using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

public interface IDashboardService
{
    Task<MemberDashboardSummaryDto> GetMemberSummaryAsync(Guid userId);
}

public class DashboardService : IDashboardService
{
    private const int RecentCount = 5;
    private readonly AppDbContext _db;

    public DashboardService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<MemberDashboardSummaryDto> GetMemberSummaryAsync(Guid userId)
    {
        var profile = await _db.Profiles
            .Include(p => p.MemberDetail)
            .FirstOrDefaultAsync(p => p.UserId == userId);

        if (profile?.MemberDetail == null)
            throw ApiException.Forbidden("Chỉ hội viên (Member) mới có trang tổng quan này");

        var memberId = profile.Id;

        // "Hôm nay" theo giờ Việt Nam (UTC+7): EndDate là DateOnly nên so với ngày UTC
        // sẽ lệch 1 ngày trong khoảng 0h-7h sáng.
        var today = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(7));

        // Nếu có nhiều gói Active (vd đang dùng + gói gia hạn xếp hàng), ưu tiên gói ĐÃ BẮT ĐẦU rồi mới tới gói
        // hết hạn sớm nhất - đó là gói đang dùng hiện tại. Gói xếp hàng (StartDate ở tương lai) chỉ lên khi
        // không còn gói nào đang chạy. Nhờ vậy dữ liệu cũ bị chồng ngày cũng không chọn nhầm gói.
        var membership = await _db.MemberMemberships
            .Where(m => m.MemberId == memberId && m.Status == MembershipStatus.Active && m.EndDate >= today)
            .OrderBy(m => m.StartDate > today)
            .ThenBy(m => m.EndDate)
            .Select(m => new { m.Id, PlanName = m.MembershipPlan.Name, m.StartDate, m.EndDate })
            .FirstOrDefaultAsync();

        var checkIns = _db.CheckIns.Where(c => c.MemberId == memberId);

        var totalCheckIns = await checkIns.CountAsync();

        var recentCheckIns = await checkIns
            .OrderByDescending(c => c.CheckedInAt)
            .Take(RecentCount)
            .Select(c => new RecentCheckInDto { Id = c.Id, CheckedInAt = c.CheckedInAt, Method = c.Method })
            .ToListAsync();

        var recentOrders = await _db.Orders
            .Where(o => o.MemberId == memberId)
            .OrderByDescending(o => o.CreatedAt)
            .Take(3)
            .Select(o => new RecentOrderDto
            {
                Id = o.Id,
                OrderCode = o.OrderCode,
                Status = o.Status,
                TotalAmount = o.TotalAmount,
                CreatedAt = o.CreatedAt,
            })
            .ToListAsync();

        return new MemberDashboardSummaryDto
        {
            ActiveMembership = membership == null
                ? null
                : new ActiveMembershipSummaryDto
                {
                    Id = membership.Id,
                    PlanName = membership.PlanName,
                    StartDate = membership.StartDate,
                    EndDate = membership.EndDate,
                    DaysLeft = membership.EndDate.DayNumber - today.DayNumber,
                },
            TotalCheckIns = totalCheckIns,
            RecentCheckIns = recentCheckIns,
            RecentOrders = recentOrders,
        };
    }
}