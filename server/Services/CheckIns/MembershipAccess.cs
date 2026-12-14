using IronGyms.Api.DTOs;
using IronGyms.Api.Models;

namespace IronGyms.Api.Services;

public record MembershipSnapshot(Guid Id, string PlanName, DateOnly StartDate, DateOnly EndDate, MembershipStatus Status);

// Allowed = có gói đang chạy. Phase: Active | PendingPayment | Upcoming | Expired | None.
// Membership: gói cho vào (khi Allowed) hoặc gói giải thích vì sao không cho vào.
public record MembershipAccessResult(bool Allowed, string Phase, MembershipSnapshot? Membership);

// Quyết định "hội viên này có được vào phòng tập hôm nay không". KHÔNG tự định nghĩa lại trạng thái gói:
// mọi phase đều lấy từ MembershipPhase.Of (cùng hàm trang Đăng ký gói dùng), nên hai nơi không thể lệch nhau.
// Hàm thuần (không DB, không đồng hồ) - "today" do người gọi truyền vào nên test được bằng ngày bất kỳ.
public static class MembershipAccess
{
    public const string None = "None";

    public static MembershipAccessResult Evaluate(IEnumerable<MembershipSnapshot> memberships, DateOnly today)
    {
        var rows = memberships
            .Select(m => (Membership: m, Phase: MembershipPhase.Of(m.Status, m.StartDate, m.EndDate, today)))
            .ToList();

        // Gói không chạy chồng nhau, nhưng dữ liệu cũ có thể chồng -> lấy gói hết hạn sớm nhất (giống DashboardService).
        var active = rows
            .Where(r => r.Phase == MembershipPhase.Active)
            .Select(r => r.Membership)
            .OrderBy(m => m.EndDate)
            .FirstOrDefault();

        if (active != null)
            return new MembershipAccessResult(true, MembershipPhase.Active, active);

        // Không có gói chạy: báo lý do hành động được nhiều nhất cho staff đứng quầy.
        // Chờ thanh toán (staff xác nhận thu tiền ngay) > sắp bắt đầu > đã hết hạn > không có gì.
        var pending = rows.Where(r => r.Phase == MembershipPhase.Pending)
            .Select(r => r.Membership).OrderByDescending(m => m.StartDate).FirstOrDefault();
        if (pending != null) return new MembershipAccessResult(false, MembershipPhase.Pending, pending);

        var upcoming = rows.Where(r => r.Phase == MembershipPhase.Upcoming)
            .Select(r => r.Membership).OrderBy(m => m.StartDate).FirstOrDefault();
        if (upcoming != null) return new MembershipAccessResult(false, MembershipPhase.Upcoming, upcoming);

        var expired = rows.Where(r => r.Phase == MembershipPhase.Expired)
            .Select(r => r.Membership).OrderByDescending(m => m.EndDate).FirstOrDefault();
        if (expired != null) return new MembershipAccessResult(false, MembershipPhase.Expired, expired);

        return new MembershipAccessResult(false, None, null);
    }
}
