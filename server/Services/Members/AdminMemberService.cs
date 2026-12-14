using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.DTOs.Common;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

public interface IAdminMemberService
{
    Task<PagedResultDto<AdminMemberListItemDto>> GetAllAsync(AdminMemberQueryParameters q);
    Task<AdminMemberDetailDto> GetByIdAsync(Guid id);
    Task<AdminMemberDetailDto> CreateAsync(CreateAdminMemberRequestDto dto);
    Task<AdminMemberDetailDto> UpdateAsync(Guid id, UpdateAdminMemberRequestDto dto);
    Task SetStatusAsync(Guid id, bool isActive);
}

public class AdminMemberService : IAdminMemberService
{
    private readonly AppDbContext _db;
    public AdminMemberService(AppDbContext db) => _db = db;

    // Chỉ lấy hội viên thật: lọc theo Role vì MemberDetail có thể còn sót ở tài khoản đã đổi sang role khác.
    private IQueryable<MemberDetail> Members() =>
        _db.MemberDetails.Where(m => m.Profile.User.Role == UserRole.Member);

    private IQueryable<Profile> MemberProfiles() =>
        _db.Profiles.Where(p => p.User.Role == UserRole.Member && p.MemberDetail != null);

    // Chuỗi rỗng hoặc toàn khoảng trắng -> null, tránh lưu "" vào DB.
    private static string? CleanText(string? s) =>
        string.IsNullOrWhiteSpace(s) ? null : s.Trim();

    public async Task<PagedResultDto<AdminMemberListItemDto>> GetAllAsync(AdminMemberQueryParameters q)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);

        // Project 1 lần để lọc/sắp xếp/đếm đều chạy trong SQL.
        var query = Members().AsNoTracking().Select(m => new
        {
            Id = m.ProfileId,
            m.Profile.FullName,
            m.Profile.User.Email,               // TODO: xác nhận Profile.User
            m.Profile.PhoneNumber,
            m.Profile.AvatarUrl,
            m.Profile.User.IsActive,            // TODO: xác nhận User.IsActive
            m.Profile.CreatedAt,
            m.Profile.UpdatedAt,
            HasActive = _db.MemberMemberships.Any(x =>
                x.MemberId == m.ProfileId && x.Status == MembershipStatus.Active && x.EndDate >= today),
            HasAny = _db.MemberMemberships.Any(x => x.MemberId == m.ProfileId),
        });

        if (!string.IsNullOrWhiteSpace(q.Search))
        {
            var s = q.Search.Trim().Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_");
            var pattern = $"%{s}%";
            query = query.Where(x =>
                EF.Functions.ILike(x.FullName, pattern) ||
                EF.Functions.ILike(x.Email, pattern) ||
                (x.PhoneNumber != null && EF.Functions.ILike(x.PhoneNumber, pattern)));
        }

        query = q.AccountStatus?.ToLowerInvariant() switch
        {
            "active" => query.Where(x => x.IsActive),
            "locked" => query.Where(x => !x.IsActive),
            _ => query,
        };

        query = q.MembershipStatus?.ToLowerInvariant() switch
        {
            "active" => query.Where(x => x.HasActive),
            "expired" => query.Where(x => x.HasAny && !x.HasActive),
            "none" => query.Where(x => !x.HasAny),
            _ => query,
        };

        if (q.From.HasValue)
        {
            var from = q.From.Value.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);
            query = query.Where(x => x.CreatedAt >= from);
        }
        if (q.To.HasValue)
        {
            var toExclusive = q.To.Value.AddDays(1).ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);
            query = query.Where(x => x.CreatedAt < toExclusive);
        }

        // Whitelist cột sort; ThenBy Id để phân trang ổn định khi trùng giá trị.
        var desc = !string.Equals(q.Dir, "asc", StringComparison.OrdinalIgnoreCase);
        query = q.Sort switch
        {
            "fullName" => desc ? query.OrderByDescending(x => x.FullName).ThenBy(x => x.Id) : query.OrderBy(x => x.FullName).ThenBy(x => x.Id),
            "email" => desc ? query.OrderByDescending(x => x.Email).ThenBy(x => x.Id) : query.OrderBy(x => x.Email).ThenBy(x => x.Id),
            "updatedAt" => desc ? query.OrderByDescending(x => x.UpdatedAt).ThenBy(x => x.Id) : query.OrderBy(x => x.UpdatedAt).ThenBy(x => x.Id),
            _ => desc ? query.OrderByDescending(x => x.CreatedAt).ThenBy(x => x.Id) : query.OrderBy(x => x.CreatedAt).ThenBy(x => x.Id),
        };

        var totalCount = await query.CountAsync();
        var rows = await query.Skip((q.Page - 1) * q.PageSize).Take(q.PageSize).ToListAsync();

        return new PagedResultDto<AdminMemberListItemDto>
        {
            Items = rows.Select(x => new AdminMemberListItemDto
            {
                Id = x.Id,
                FullName = x.FullName,
                Email = x.Email,
                PhoneNumber = x.PhoneNumber,
                AvatarUrl = x.AvatarUrl,
                IsActive = x.IsActive,
                MembershipStatus = x.HasActive ? "Active" : x.HasAny ? "Expired" : "None",
                CreatedAt = x.CreatedAt,
                UpdatedAt = x.UpdatedAt,
            }).ToList(),
            TotalCount = totalCount,
            Page = q.Page,
            PageSize = q.PageSize,
        };
    }


    public async Task<AdminMemberDetailDto> GetByIdAsync(Guid id)
    {
        var m = await Members().AsNoTracking()
            .Include(x => x.Profile).ThenInclude(p => p.User)
            .FirstOrDefaultAsync(x => x.ProfileId == id);

        if (m == null)
            throw ApiException.NotFound("Không tìm thấy hội viên");

        var today = DateOnly.FromDateTime(DateTime.UtcNow);

        var memberships = await _db.MemberMemberships.AsNoTracking()
            .Include(x => x.MembershipPlan)
            .Where(x => x.MemberId == id)
            .OrderByDescending(x => x.StartDate)
            .ToListAsync();

        // Dùng chung cho danh sách "gần đây" và tổng đã chi.
        var memberPayments = _db.Payments.AsNoTracking()
            .Where(p => (p.MemberMembership != null && p.MemberMembership.MemberId == id)
                     || (p.Order != null && p.Order.MemberId == id));

        var payments = await memberPayments
            .OrderByDescending(p => p.CreatedAt)
            .Take(5)
            .ToListAsync();

        var current = memberships.FirstOrDefault(x =>
            x.Status == MembershipStatus.Active && x.EndDate >= today);

        var stats = new AdminMemberStatsDto
        {
            MembershipCount = memberships.Count(x =>
                x.Status is MembershipStatus.Active or MembershipStatus.Expired),
            PtSessionsCompleted = await _db.TrainingSchedules
                .CountAsync(s => s.MemberId == id && s.Status == ScheduleStatus.Completed),
            CheckInCount = await _db.CheckIns.CountAsync(c => c.MemberId == id),
            OrderCount = await _db.Orders
                .CountAsync(o => o.MemberId == id && o.Status != OrderStatus.Cancelled),
            TotalSpent = await memberPayments
                .Where(p => p.Status == PaymentStatus.Success)
                .SumAsync(p => (decimal?)p.Amount) ?? 0m,
        };

        return new AdminMemberDetailDto
        {
            Id = m.ProfileId,
            FullName = m.Profile.FullName,
            Email = m.Profile.User.Email,
            PhoneNumber = m.Profile.PhoneNumber,
            AvatarUrl = m.Profile.AvatarUrl,
            IsActive = m.Profile.User.IsActive,
            MembershipStatus = current != null ? "Active" : memberships.Count > 0 ? "Expired" : "None",
            CreatedAt = m.Profile.CreatedAt,
            UpdatedAt = m.Profile.UpdatedAt,

            Gender = m.Profile.Gender,
            DateOfBirth = m.Profile.DateOfBirth,
            AddressLine = m.Profile.AddressLine,
            Ward = m.Profile.Ward,
            Province = m.Profile.Province,

            CurrentPlanName = current?.MembershipPlan.Name,
            CurrentPlanEndDate = current?.EndDate,
            Stats = stats,

            Memberships = memberships.Select(x => new AdminMemberMembershipDto
            {
                Id = x.Id,
                PlanName = x.MembershipPlan.Name,
                Price = x.Price,
                PtSessionsTotal = x.PtSessionsTotal,
                StartDate = x.StartDate,
                EndDate = x.EndDate,
                Status = x.Status.ToString(),
            }).ToList(),

            RecentPayments = payments.Select(p => new PaymentResponseDto
            {
                Id = p.Id,
                For = p.For,
                MemberMembershipId = p.MemberMembershipId,
                OrderId = p.OrderId,
                Amount = p.Amount,
                Method = p.Method,
                Status = p.Status,
                ProviderTransactionId = p.ProviderTransactionId,
                PaidAt = p.PaidAt,
                CreatedAt = p.CreatedAt,
            }).ToList(),
        };
    }

    public async Task<AdminMemberDetailDto> UpdateAsync(Guid id, UpdateAdminMemberRequestDto dto)
    {
        var profile = await MemberProfiles().FirstOrDefaultAsync(p => p.Id == id);

        if (profile == null)
            throw ApiException.NotFound("Không tìm thấy hội viên");

        if (dto.DateOfBirth.HasValue
            && dto.DateOfBirth.Value > DateOnly.FromDateTime(DateTime.UtcNow))
            throw ApiException.BadRequest("Ngày sinh không hợp lệ");

        profile.FullName = dto.FullName.Trim();
        profile.PhoneNumber = CleanText(dto.PhoneNumber);
        profile.Gender = dto.Gender;
        profile.DateOfBirth = dto.DateOfBirth;
        profile.AddressLine = CleanText(dto.AddressLine);
        profile.Ward = CleanText(dto.Ward);
        profile.Province = CleanText(dto.Province);
        profile.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        return await GetByIdAsync(id);
    }

    public async Task SetStatusAsync(Guid id, bool isActive)
    {
        var profile = await MemberProfiles()
            .Include(p => p.User)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (profile == null)
            throw ApiException.NotFound("Không tìm thấy hội viên");

        profile.User.IsActive = isActive;
        profile.UpdatedAt = DateTime.UtcNow;

        // TODO: khi khoá, thu hồi luôn refresh token của user này, nếu không họ vẫn
        // dùng được tới khi access token hết hạn. Và /auth/login nên chặn IsActive == false.
        await _db.SaveChangesAsync();
    }

    public Task<AdminMemberDetailDto> CreateAsync(CreateAdminMemberRequestDto dto)
    {
        // TODO: tái dùng đúng logic đăng ký Member của AuthService (hash mật khẩu,
        // Dán AuthService.Register lên, mình viết nốt phần này.
        throw new NotImplementedException();
    }
}