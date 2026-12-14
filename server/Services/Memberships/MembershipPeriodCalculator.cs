using IronGyms.Api.Data;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

// Quy tắc xếp thời hạn gói tập - MỘT chỗ duy nhất để lúc tạo đơn (ngày dự kiến) và lúc kích hoạt (ngày thật)
// không bao giờ lệch nhau.
public static class MembershipPeriodCalculator
{
    // Ngày bắt đầu của gói mới = NGÀY SAU khi gói Active cuối cùng của member hết hạn (gói không chạy chồng nhau,
    // không mất ngày nào); nếu member không còn gói nào hiệu lực thì bắt đầu từ hôm nay theo giờ Việt Nam.
    //
    // EndDate là ngày CUỐI CÙNG còn hiệu lực (DashboardService coi gói còn Active đến hết ngày EndDate,
    // ScheduleService so slotDate <= EndDate) nên gói kế tiếp bắt đầu từ EndDate + 1 là vừa khít.
    // Muốn bắt đầu ngay trong ngày EndDate thì bỏ AddDays(1).
    //
    // Chỉ tính gói đã Active (đã thanh toán). Gói PendingPayment chưa thanh toán không giữ chỗ.
    // Phải lọc EndDate >= hôm nay vì hệ thống không có job đổi gói quá hạn sang Expired - gói hết hạn vẫn mang
    // trạng thái Active.
    public static async Task<DateOnly> GetNextStartDateAsync(
        AppDbContext db, Guid memberId, Guid? excludeMembershipId = null)
    {
        var today = VnTime.TodayLocal();
        var exclude = excludeMembershipId ?? Guid.Empty;

        var latestEnd = await db.MemberMemberships
            .Where(m => m.MemberId == memberId
                && m.Id != exclude
                && m.Status == MembershipStatus.Active
                && m.EndDate >= today)
            .MaxAsync(m => (DateOnly?)m.EndDate);

        return latestEnd.HasValue ? latestEnd.Value.AddDays(1) : today;
    }
}
