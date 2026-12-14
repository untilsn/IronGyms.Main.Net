using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.DTOs.Common;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

public interface IAdminCheckInService
{
    Task<PagedResultDto<CheckInListItemDto>> GetAllAsync(CheckInQueryParameters q);
    Task<List<CheckInMemberOptionDto>> SearchMembersAsync(string? search);
}

// Phía quản trị có mô hình truy vấn riêng (lọc ngày, tìm theo hội viên, phân trang) nên tách khỏi CheckInService,
// giống AdminMembershipService / AdminMemberService.
public class AdminCheckInService : IAdminCheckInService
{
    private const int MemberSearchLimit = 10;
    private const int MemberSearchMinLength = 2;

    private readonly AppDbContext _db;
    private readonly TimeProvider _time;

    public AdminCheckInService(AppDbContext db, TimeProvider time)
    {
        _db = db;
        _time = time;
    }

    // Dùng chung cho cả trang Lịch sử (khoảng ngày) lẫn danh sách "lượt vào hôm nay" ở màn hình quầy
    // (from = to = hôm nay, pageSize nhỏ) - không cần endpoint riêng.
    public async Task<PagedResultDto<CheckInListItemDto>> GetAllAsync(CheckInQueryParameters q)
    {
        var today = DateOnly.FromDateTime(VnTime.ToLocal(_time.GetUtcNow().UtcDateTime));

        // Chỉ gửi một đầu thì coi như xem đúng ngày đó; không gửi gì = hôm nay.
        var from = q.From ?? q.To ?? today;
        var to = q.To ?? from;
        if (from > to)
            throw ApiException.BadRequest("Ngày bắt đầu phải trước hoặc bằng ngày kết thúc");

        // Ngày lọc theo giờ VN, đổi sang UTC để so với DB; đầu cuối là nửa mở [from, to + 1 ngày).
        var fromUtc = VnTime.ToUtc(from, TimeOnly.MinValue);
        var toExclusiveUtc = VnTime.ToUtc(to.AddDays(1), TimeOnly.MinValue);

        var query = _db.CheckIns.AsNoTracking()
            .Where(c => c.CheckedInAt >= fromUtc && c.CheckedInAt < toExclusiveUtc);

        if (q.Method.HasValue)
            query = query.Where(c => c.Method == q.Method.Value);

        if (!string.IsNullOrWhiteSpace(q.Search))
        {
            var pattern = LikePattern(q.Search);
            query = query.Where(c =>
                EF.Functions.ILike(c.Member.Profile.FullName, pattern) ||
                EF.Functions.ILike(c.Member.Profile.User.Email, pattern) ||
                (c.Member.Profile.PhoneNumber != null && EF.Functions.ILike(c.Member.Profile.PhoneNumber, pattern)));
        }

        var totalCount = await query.CountAsync();

        // Mới nhất trước; ThenBy Id để phân trang ổn định khi hai lượt trùng giây.
        var items = await query
            .OrderByDescending(c => c.CheckedInAt).ThenBy(c => c.Id)
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .Select(c => new CheckInListItemDto
            {
                Id = c.Id,
                CheckedInAt = c.CheckedInAt,
                MemberId = c.MemberId,
                MemberName = c.Member.Profile.FullName,
                MemberPhone = c.Member.Profile.PhoneNumber,
                MemberAvatarUrl = c.Member.Profile.AvatarUrl,
                MembershipId = c.MemberMembershipId,
                PlanName = c.MemberMembership != null ? c.MemberMembership.MembershipPlan.Name : null,
                Method = c.Method,
                StaffName = c.Staff != null ? c.Staff.Profile.FullName : null,
            })
            .ToListAsync();

        return new PagedResultDto<CheckInListItemDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = q.Page,
            PageSize = q.PageSize,
        };
    }

    // Staff không gọi được api/admin/members (Admin-only) nên cần ô tìm riêng cho check-in tay.
    // Kèm trạng thái gói để staff thấy ngay ai còn hạn trước khi bấm.
    public async Task<List<CheckInMemberOptionDto>> SearchMembersAsync(string? search)
    {
        // Không trả cả danh sách hội viên khi ô tìm còn trống/quá ngắn.
        if (string.IsNullOrWhiteSpace(search) || search.Trim().Length < MemberSearchMinLength)
            return new();

        var pattern = LikePattern(search);

        var members = await _db.MemberDetails.AsNoTracking()
            .Where(d => d.Profile.User.Role == UserRole.Member
                && (EF.Functions.ILike(d.Profile.FullName, pattern)
                    || EF.Functions.ILike(d.Profile.User.Email, pattern)
                    || (d.Profile.PhoneNumber != null && EF.Functions.ILike(d.Profile.PhoneNumber, pattern))))
            .OrderBy(d => d.Profile.FullName)
            .Take(MemberSearchLimit)
            .Select(d => new
            {
                d.ProfileId,
                d.Profile.FullName,
                d.Profile.PhoneNumber,
                d.Profile.User.Email,
                d.Profile.AvatarUrl,
            })
            .ToListAsync();

        if (members.Count == 0) return new();

        var ids = members.Select(m => m.ProfileId).ToList();
        var memberships = (await _db.MemberMemberships.AsNoTracking()
                .Where(m => ids.Contains(m.MemberId))
                .Select(m => new { m.MemberId, m.Id, PlanName = m.MembershipPlan.Name, m.StartDate, m.EndDate, m.Status })
                .ToListAsync())
            .ToLookup(m => m.MemberId);

        var today = DateOnly.FromDateTime(VnTime.ToLocal(_time.GetUtcNow().UtcDateTime));

        return members.Select(m =>
        {
            var access = MembershipAccess.Evaluate(
                memberships[m.ProfileId].Select(r => new MembershipSnapshot(r.Id, r.PlanName, r.StartDate, r.EndDate, r.Status)),
                today);

            return new CheckInMemberOptionDto
            {
                MemberId = m.ProfileId,
                FullName = m.FullName,
                Phone = m.PhoneNumber,
                Email = m.Email,
                AvatarUrl = m.AvatarUrl,
                Phase = access.Phase,
                PlanName = access.Membership?.PlanName,
                PlanEndDate = access.Membership?.EndDate,
            };
        }).ToList();
    }

    // Escape ký tự đặc biệt của LIKE (\ % _) để người dùng gõ "%" không khớp mọi dòng.
    private static string LikePattern(string search)
    {
        var s = search.Trim().Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_");
        return $"%{s}%";
    }
}
