using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.DTOs.Common;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

public interface IAdminScheduleService
{
    Task<PagedResultDto<AdminScheduleListItemDto>> GetPagedAsync(AdminScheduleQueryParameters q);
    Task<AdminScheduleSummaryDto> GetSummaryAsync();
    Task<AdminScheduleFilterOptionsDto> GetFilterOptionsAsync();
}

// Phía quản trị cần mô hình truy vấn khác ScheduleService (tìm theo tên, lọc trạng thái suy ra từ giờ,
// phân trang, sắp xếp, thống kê) nên tách riêng, giống AdminMembershipService / AdminCheckInService.
// Huỷ hộ / hoàn thành / vắng mặt KHÔNG nằm ở đây: dùng lại POST api/schedules/{id}/cancel|complete|no-show
// (ScheduleService) để mọi vai trò chạy chung đúng một luật.
public class AdminScheduleService : IAdminScheduleService
{
    private readonly AppDbContext _db;
    private readonly TimeProvider _time;

    public AdminScheduleService(AppDbContext db, TimeProvider time)
    {
        _db = db;
        _time = time;
    }

    // Định nghĩa trạng thái hiển thị. Phải khớp client (utils/scheduleStatus.js getDisplayStatus):
    // Booked mà EndTime đã qua = "awaiting" (chờ xác nhận), còn lại là "upcoming" (kể cả buổi đang diễn ra).
    private static IQueryable<TrainingSchedule> ApplyStatus(
        IQueryable<TrainingSchedule> q, string? status, DateTime now) => status?.ToLowerInvariant() switch
    {
        "upcoming" => q.Where(s => s.Status == ScheduleStatus.Booked && s.EndTime >= now),
        "awaiting" => q.Where(s => s.Status == ScheduleStatus.Booked && s.EndTime < now),
        "completed" => q.Where(s => s.Status == ScheduleStatus.Completed),
        "noshow" => q.Where(s => s.Status == ScheduleStatus.NoShow),
        "cancelled" => q.Where(s => s.Status == ScheduleStatus.Cancelled || s.Status == ScheduleStatus.LateCancelled),
        _ => q,
    };

    public async Task<PagedResultDto<AdminScheduleListItemDto>> GetPagedAsync(AdminScheduleQueryParameters q)
    {
        if (q.From.HasValue && q.To.HasValue && q.From > q.To)
            throw ApiException.BadRequest("Ngày bắt đầu phải trước hoặc bằng ngày kết thúc");

        var now = _time.GetUtcNow().UtcDateTime;

        var query = ApplyStatus(_db.TrainingSchedules.AsNoTracking(), q.Status, now);

        if (q.MemberId.HasValue)
            query = query.Where(s => s.MemberId == q.MemberId.Value);
        if (q.TrainerId.HasValue)
            query = query.Where(s => s.TrainerId == q.TrainerId.Value);

        // Ngày lọc theo giờ VN, đổi sang UTC để so với DB; đầu cuối là nửa mở [from, to + 1 ngày).
        if (q.From.HasValue)
        {
            var fromUtc = VnTime.ToUtc(q.From.Value, TimeOnly.MinValue);
            query = query.Where(s => s.StartTime >= fromUtc);
        }
        if (q.To.HasValue)
        {
            var toExclusiveUtc = VnTime.ToUtc(q.To.Value.AddDays(1), TimeOnly.MinValue);
            query = query.Where(s => s.StartTime < toExclusiveUtc);
        }

        if (!string.IsNullOrWhiteSpace(q.Search))
        {
            var pattern = LikePattern(q.Search);
            query = query.Where(s =>
                EF.Functions.ILike(s.Member.Profile.FullName, pattern) ||
                EF.Functions.ILike(s.Member.Profile.User.Email, pattern) ||
                (s.Member.Profile.PhoneNumber != null && EF.Functions.ILike(s.Member.Profile.PhoneNumber, pattern)) ||
                EF.Functions.ILike(s.Trainer.Profile.FullName, pattern));
        }

        // Whitelist cột sort; ThenBy Id để phân trang ổn định khi trùng giá trị.
        var desc = !string.Equals(q.Dir, "asc", StringComparison.OrdinalIgnoreCase);
        query = q.Sort switch
        {
            "memberName" => desc ? query.OrderByDescending(s => s.Member.Profile.FullName).ThenBy(s => s.Id) : query.OrderBy(s => s.Member.Profile.FullName).ThenBy(s => s.Id),
            "trainerName" => desc ? query.OrderByDescending(s => s.Trainer.Profile.FullName).ThenBy(s => s.Id) : query.OrderBy(s => s.Trainer.Profile.FullName).ThenBy(s => s.Id),
            "createdAt" => desc ? query.OrderByDescending(s => s.CreatedAt).ThenBy(s => s.Id) : query.OrderBy(s => s.CreatedAt).ThenBy(s => s.Id),
            _ => desc ? query.OrderByDescending(s => s.StartTime).ThenBy(s => s.Id) : query.OrderBy(s => s.StartTime).ThenBy(s => s.Id),
        };

        var totalCount = await query.CountAsync();

        var rows = await query
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .Select(s => new
            {
                s.Id,
                s.StartTime,
                s.EndTime,
                s.Status,
                s.Notes,
                s.CancelReason,
                s.CreatedAt,
                s.UpdatedAt,
                s.MemberId,
                MemberName = s.Member.Profile.FullName,
                MemberEmail = s.Member.Profile.User.Email,
                MemberPhone = s.Member.Profile.PhoneNumber,
                MemberAvatarUrl = s.Member.Profile.AvatarUrl,
                s.TrainerId,
                TrainerName = s.Trainer.Profile.FullName,
                TrainerAvatarUrl = s.Trainer.Profile.AvatarUrl,
                s.MemberMembershipId,
                PlanName = s.MemberMembership.MembershipPlan.Name,
                s.MemberMembership.PtSessionsTotal,
            })
            .ToListAsync();

        var used = await PtUsedAsync(rows.Select(r => r.MemberMembershipId).Distinct().ToList());

        return new PagedResultDto<AdminScheduleListItemDto>
        {
            Items = rows.Select(r => new AdminScheduleListItemDto
            {
                Id = r.Id,
                StartTime = r.StartTime,
                EndTime = r.EndTime,
                Status = r.Status,
                Notes = r.Notes,
                CancelReason = r.CancelReason,
                CreatedAt = r.CreatedAt,
                UpdatedAt = r.UpdatedAt,
                MemberId = r.MemberId,
                MemberName = r.MemberName,
                MemberEmail = r.MemberEmail,
                MemberPhone = r.MemberPhone,
                MemberAvatarUrl = r.MemberAvatarUrl,
                TrainerId = r.TrainerId,
                TrainerName = r.TrainerName,
                TrainerAvatarUrl = r.TrainerAvatarUrl,
                MemberMembershipId = r.MemberMembershipId,
                PlanName = r.PlanName,
                PtSessionsTotal = r.PtSessionsTotal,
                PtSessionsUsed = used.GetValueOrDefault(r.MemberMembershipId),
            }).ToList(),
            TotalCount = totalCount,
            Page = q.Page,
            PageSize = q.PageSize,
        };
    }

    public async Task<AdminScheduleSummaryDto> GetSummaryAsync()
    {
        var now = _time.GetUtcNow().UtcDateTime;
        var today = DateOnly.FromDateTime(VnTime.ToLocal(now));
        var todayStartUtc = VnTime.ToUtc(today, TimeOnly.MinValue);
        var todayEndUtc = VnTime.ToUtc(today.AddDays(1), TimeOnly.MinValue);

        // Một query gộp, đếm bằng điều kiện - cùng định nghĩa với ApplyStatus.
        var s = await _db.TrainingSchedules.AsNoTracking()
            .GroupBy(_ => 1)
            .Select(g => new AdminScheduleSummaryDto
            {
                Upcoming = g.Count(x => x.Status == ScheduleStatus.Booked && x.EndTime >= now),
                AwaitingConfirm = g.Count(x => x.Status == ScheduleStatus.Booked && x.EndTime < now),
                Completed = g.Count(x => x.Status == ScheduleStatus.Completed),
                NoShow = g.Count(x => x.Status == ScheduleStatus.NoShow),
                Cancelled = g.Count(x => x.Status == ScheduleStatus.Cancelled || x.Status == ScheduleStatus.LateCancelled),
                LateCancelled = g.Count(x => x.Status == ScheduleStatus.LateCancelled),
                Today = g.Count(x => x.StartTime >= todayStartUtc && x.StartTime < todayEndUtc
                    && x.Status != ScheduleStatus.Cancelled && x.Status != ScheduleStatus.LateCancelled),
            })
            .FirstOrDefaultAsync();

        return s ?? new AdminScheduleSummaryDto();
    }

    public async Task<AdminScheduleFilterOptionsDto> GetFilterOptionsAsync()
    {
        var trainers = await _db.TrainerDetails.AsNoTracking()
            .OrderBy(t => t.Profile.FullName)
            .Select(t => new AdminScheduleTrainerOptionDto
            {
                Id = t.ProfileId,
                Name = t.Profile.FullName,
                IsActive = t.Profile.User.IsActive,
            })
            .ToListAsync();

        return new AdminScheduleFilterOptionsDto { Trainers = trainers };
    }

    // Số buổi PT đã dùng = buổi có Status != Cancelled - cùng quy tắc với ScheduleService.LoadUsedAsync.
    private async Task<Dictionary<Guid, int>> PtUsedAsync(List<Guid> membershipIds)
    {
        if (membershipIds.Count == 0) return new();

        return await _db.TrainingSchedules.AsNoTracking()
            .Where(s => membershipIds.Contains(s.MemberMembershipId) && s.Status != ScheduleStatus.Cancelled)
            .GroupBy(s => s.MemberMembershipId)
            .Select(g => new { Id = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Id, x => x.Count);
    }

    // Escape % _ \ để người dùng gõ ký tự đặc biệt vẫn tìm đúng theo nghĩa đen.
    private static string LikePattern(string search)
    {
        var s = search.Trim().Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_");
        return $"%{s}%";
    }
}
