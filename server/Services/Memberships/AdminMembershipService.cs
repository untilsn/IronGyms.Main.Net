using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.DTOs.Common;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

public interface IAdminMembershipService
{
    Task<PagedResultDto<AdminMembershipListItemDto>> GetAllAsync(AdminMembershipQueryParameters q);
    Task<AdminMembershipSummaryDto> GetSummaryAsync();
    Task<List<AdminPlanOptionDto>> GetPlanOptionsAsync();
    Task<AdminMembershipDetailDto> GetByIdAsync(Guid id);
}

// Phía quản trị cần mô hình truy vấn khác hẳn MemberMembershipService (tìm theo hội viên, lọc theo
// trạng thái hiệu lực, phân trang, sắp xếp) nên tách riêng, giống AdminMemberService.
public class AdminMembershipService : IAdminMembershipService
{
    private const int ExpiringSoonDays = 7;

    private readonly AppDbContext _db;
    public AdminMembershipService(AppDbContext db) => _db = db;

    // Gói Active nhưng quá EndDate vẫn là Expired; Active chưa tới StartDate là Upcoming.
    private static IQueryable<MemberMembership> ByPhase(
        IQueryable<MemberMembership> q, string phase, DateOnly today) => phase switch
    {
        "pending" => q.Where(m => m.Status == MembershipStatus.PendingPayment),
        "cancelled" => q.Where(m => m.Status == MembershipStatus.Cancelled),
        "active" => q.Where(m => m.Status == MembershipStatus.Active && m.StartDate <= today && m.EndDate >= today),
        "upcoming" => q.Where(m => m.Status == MembershipStatus.Active && m.StartDate > today),
        "expired" => q.Where(m => m.Status == MembershipStatus.Expired
                               || (m.Status == MembershipStatus.Active && m.EndDate < today)),
        _ => q,
    };

    public async Task<PagedResultDto<AdminMembershipListItemDto>> GetAllAsync(AdminMembershipQueryParameters q)
    {
        var today = VnTime.TodayLocal();

        var query = _db.MemberMemberships.AsNoTracking()
            .Where(m => m.Member.Profile.User.Role == UserRole.Member);

        query = ByPhase(query, q.Status?.ToLowerInvariant() ?? "", today);

        if (q.PlanId.HasValue)
            query = query.Where(m => m.MembershipPlanId == q.PlanId.Value);

        if (q.Method.HasValue)
            query = query.Where(m => m.Payments.Any(p => p.Method == q.Method.Value));

        if (!string.IsNullOrWhiteSpace(q.Search))
        {
            var s = q.Search.Trim().Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_");
            var pattern = $"%{s}%";
            query = query.Where(m =>
                EF.Functions.ILike(m.Member.Profile.FullName, pattern) ||
                EF.Functions.ILike(m.Member.Profile.User.Email, pattern) ||
                (m.Member.Profile.PhoneNumber != null && EF.Functions.ILike(m.Member.Profile.PhoneNumber, pattern)));
        }

        // Ngày đăng ký lọc theo giờ VN (đổi sang UTC để so với DB).
        if (q.From.HasValue)
        {
            var from = VnTime.ToUtc(q.From.Value, TimeOnly.MinValue);
            query = query.Where(m => m.CreatedAt >= from);
        }
        if (q.To.HasValue)
        {
            var toExclusive = VnTime.ToUtc(q.To.Value.AddDays(1), TimeOnly.MinValue);
            query = query.Where(m => m.CreatedAt < toExclusive);
        }

        // Whitelist cột sort; ThenBy Id để phân trang ổn định khi trùng giá trị.
        var desc = !string.Equals(q.Dir, "asc", StringComparison.OrdinalIgnoreCase);
        query = q.Sort switch
        {
            "startDate" => desc ? query.OrderByDescending(m => m.StartDate).ThenBy(m => m.Id) : query.OrderBy(m => m.StartDate).ThenBy(m => m.Id),
            "endDate" => desc ? query.OrderByDescending(m => m.EndDate).ThenBy(m => m.Id) : query.OrderBy(m => m.EndDate).ThenBy(m => m.Id),
            "price" => desc ? query.OrderByDescending(m => m.Price).ThenBy(m => m.Id) : query.OrderBy(m => m.Price).ThenBy(m => m.Id),
            "memberName" => desc ? query.OrderByDescending(m => m.Member.Profile.FullName).ThenBy(m => m.Id) : query.OrderBy(m => m.Member.Profile.FullName).ThenBy(m => m.Id),
            "planName" => desc ? query.OrderByDescending(m => m.MembershipPlan.Name).ThenBy(m => m.Id) : query.OrderBy(m => m.MembershipPlan.Name).ThenBy(m => m.Id),
            _ => desc ? query.OrderByDescending(m => m.CreatedAt).ThenBy(m => m.Id) : query.OrderBy(m => m.CreatedAt).ThenBy(m => m.Id),
        };

        var totalCount = await query.CountAsync();

        var rows = await query
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .Select(m => new
            {
                m.Id,
                m.MemberId,
                MemberName = m.Member.Profile.FullName,
                MemberEmail = m.Member.Profile.User.Email,
                MemberPhone = m.Member.Profile.PhoneNumber,
                MemberAvatarUrl = m.Member.Profile.AvatarUrl,
                m.MembershipPlanId,
                PlanName = m.MembershipPlan.Name,
                m.Price,
                m.StartDate,
                m.EndDate,
                m.Status,
                m.PtSessionsTotal,
                m.CreatedAt,
                Payment = m.Payments.OrderByDescending(p => p.CreatedAt)
                    .Select(p => new { p.Id, p.Method, p.Status })
                    .FirstOrDefault(),
            })
            .ToListAsync();

        var used = await PtUsedAsync(rows.Where(r => r.PtSessionsTotal > 0).Select(r => r.Id).ToList());

        return new PagedResultDto<AdminMembershipListItemDto>
        {
            Items = rows.Select(r => new AdminMembershipListItemDto
            {
                Id = r.Id,
                MemberId = r.MemberId,
                MemberName = r.MemberName,
                MemberEmail = r.MemberEmail,
                MemberPhone = r.MemberPhone,
                MemberAvatarUrl = r.MemberAvatarUrl,
                PlanId = r.MembershipPlanId,
                PlanName = r.PlanName,
                Price = r.Price,
                StartDate = r.StartDate,
                EndDate = r.EndDate,
                Phase = MembershipPhase.Of(r.Status, r.StartDate, r.EndDate, today),
                DaysLeft = Math.Max(0, r.EndDate.DayNumber - today.DayNumber),
                PtSessionsTotal = r.PtSessionsTotal,
                PtSessionsUsed = used.GetValueOrDefault(r.Id),
                PaymentId = r.Payment?.Id,
                PaymentMethod = r.Payment?.Method,
                PaymentStatus = r.Payment?.Status,
                CreatedAt = r.CreatedAt,
            }).ToList(),
            TotalCount = totalCount,
            Page = q.Page,
            PageSize = q.PageSize,
        };
    }

    public async Task<AdminMembershipSummaryDto> GetSummaryAsync()
    {
        var today = VnTime.TodayLocal();
        var soon = today.AddDays(ExpiringSoonDays);

        var members = _db.MemberMemberships.AsNoTracking()
            .Where(m => m.Member.Profile.User.Role == UserRole.Member);

        // Một query gộp, đếm bằng điều kiện - cùng định nghĩa với ByPhase để số ô và số dòng bảng luôn khớp.
        var s = await members
            .GroupBy(_ => 1)
            .Select(g => new AdminMembershipSummaryDto
            {
                Active = g.Count(m => m.Status == MembershipStatus.Active && m.StartDate <= today && m.EndDate >= today),
                ExpiringSoon = g.Count(m => m.Status == MembershipStatus.Active && m.StartDate <= today
                                            && m.EndDate >= today && m.EndDate <= soon),
                Upcoming = g.Count(m => m.Status == MembershipStatus.Active && m.StartDate > today),
                Pending = g.Count(m => m.Status == MembershipStatus.PendingPayment),
                Expired = g.Count(m => m.Status == MembershipStatus.Expired
                                    || (m.Status == MembershipStatus.Active && m.EndDate < today)),
                Cancelled = g.Count(m => m.Status == MembershipStatus.Cancelled),
            })
            .FirstOrDefaultAsync();

        return s ?? new AdminMembershipSummaryDto();
    }

    // Cả gói đã ngừng bán: hội viên cũ vẫn đang dùng chúng nên cần lọc được.
    public Task<List<AdminPlanOptionDto>> GetPlanOptionsAsync() =>
        _db.MembershipPlans.AsNoTracking()
            .OrderBy(p => p.Name)
            .Select(p => new AdminPlanOptionDto { Id = p.Id, Name = p.Name })
            .ToListAsync();

    public async Task<AdminMembershipDetailDto> GetByIdAsync(Guid id)
    {
        var m = await _db.MemberMemberships.AsNoTracking()
            .Include(x => x.MembershipPlan)
            .Include(x => x.Member).ThenInclude(md => md.Profile).ThenInclude(p => p.User)
            .Include(x => x.Payments)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (m == null)
            throw ApiException.NotFound("Không tìm thấy lượt đăng ký gói");

        var today = VnTime.TodayLocal();
        var used = (await PtUsedAsync(new List<Guid> { id })).GetValueOrDefault(id);
        var payments = m.Payments.OrderByDescending(p => p.CreatedAt).ToList();
        var latest = payments.FirstOrDefault();

        var siblings = await _db.MemberMemberships.AsNoTracking()
            .Where(x => x.MemberId == m.MemberId && x.Id != id)
            .OrderByDescending(x => x.StartDate)
            .Take(10)
            .Select(x => new { x.Id, PlanName = x.MembershipPlan.Name, x.StartDate, x.EndDate, x.Status })
            .ToListAsync();

        return new AdminMembershipDetailDto
        {
            Id = m.Id,
            MemberId = m.MemberId,
            MemberName = m.Member.Profile.FullName,
            MemberEmail = m.Member.Profile.User.Email,
            MemberPhone = m.Member.Profile.PhoneNumber,
            MemberAvatarUrl = m.Member.Profile.AvatarUrl,
            PlanId = m.MembershipPlanId,
            PlanName = m.MembershipPlan.Name,
            PlanDurationDays = m.MembershipPlan.DurationDays,
            Price = m.Price,
            StartDate = m.StartDate,
            EndDate = m.EndDate,
            Phase = MembershipPhase.Of(m.Status, m.StartDate, m.EndDate, today),
            DaysLeft = Math.Max(0, m.EndDate.DayNumber - today.DayNumber),
            PtSessionsTotal = m.PtSessionsTotal,
            PtSessionsUsed = used,
            PtSessionsRemaining = Math.Max(0, m.PtSessionsTotal - used),
            PaymentId = latest?.Id,
            PaymentMethod = latest?.Method,
            PaymentStatus = latest?.Status,
            CreatedAt = m.CreatedAt,
            Payments = payments.Select(p => new AdminMembershipPaymentDto
            {
                Id = p.Id,
                Amount = p.Amount,
                Method = p.Method,
                Status = p.Status,
                ProviderTransactionId = p.ProviderTransactionId,
                PaidAt = p.PaidAt,
                CreatedAt = p.CreatedAt,
            }).ToList(),
            OtherMemberships = siblings.Select(x => new AdminMembershipSiblingDto
            {
                Id = x.Id,
                PlanName = x.PlanName,
                StartDate = x.StartDate,
                EndDate = x.EndDate,
                Phase = MembershipPhase.Of(x.Status, x.StartDate, x.EndDate, today),
            }).ToList(),
        };
    }

    // Số buổi PT đã dùng = buổi có Status != Cancelled - cùng quy tắc với MemberMembershipService.
    private async Task<Dictionary<Guid, int>> PtUsedAsync(List<Guid> membershipIds)
    {
        if (membershipIds.Count == 0) return new();

        return await _db.TrainingSchedules.AsNoTracking()
            .Where(s => membershipIds.Contains(s.MemberMembershipId) && s.Status != ScheduleStatus.Cancelled)
            .GroupBy(s => s.MemberMembershipId)
            .Select(g => new { Id = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Id, x => x.Count);
    }
}
