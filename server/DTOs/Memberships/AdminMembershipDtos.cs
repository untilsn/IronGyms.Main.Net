using IronGyms.Api.Models;

namespace IronGyms.Api.DTOs;

// Trạng thái HIỆU LỰC của một lượt đăng ký, tính từ Status trong DB + ngày hôm nay (giờ VN).
// Cần tính vì hệ thống không có job đổi gói quá hạn sang Expired, và gói đã trả tiền nhưng xếp hàng
// sau gói hiện tại vẫn mang Status = Active dù chưa tới ngày bắt đầu.
public static class MembershipPhase
{
    public const string Pending = "PendingPayment"; // chờ thanh toán
    public const string Active = "Active";          // đang chạy
    public const string Upcoming = "Upcoming";      // đã trả tiền, xếp hàng chờ tới ngày bắt đầu
    public const string Expired = "Expired";        // hết hạn
    public const string Cancelled = "Cancelled";    // đã huỷ

    public static string Of(MembershipStatus status, DateOnly start, DateOnly end, DateOnly today) => status switch
    {
        MembershipStatus.PendingPayment => Pending,
        MembershipStatus.Cancelled => Cancelled,
        MembershipStatus.Expired => Expired,
        _ => end < today ? Expired : start > today ? Upcoming : Active,
    };
}

public class AdminMembershipQueryParameters
{
    public string? Search { get; set; }       // tên / email / số điện thoại hội viên
    public string? Status { get; set; }       // pending | active | upcoming | expired | cancelled
    public Guid? PlanId { get; set; }
    public PaymentMethod? Method { get; set; }
    public DateOnly? From { get; set; }       // ngày đăng ký (giờ VN), gồm cả hai đầu
    public DateOnly? To { get; set; }
    public string? Sort { get; set; }         // createdAt | startDate | endDate | price | memberName | planName
    public string? Dir { get; set; }

    private int _page = 1;
    public int Page { get => _page; set => _page = value < 1 ? 1 : value; }

    private int _pageSize = 10;
    public int PageSize { get => _pageSize; set => _pageSize = value is < 1 or > 100 ? 10 : value; }
}

public class AdminMembershipListItemDto
{
    public Guid Id { get; set; }

    public Guid MemberId { get; set; }
    public string MemberName { get; set; } = null!;
    public string MemberEmail { get; set; } = null!;
    public string? MemberPhone { get; set; }
    public string? MemberAvatarUrl { get; set; }

    public Guid PlanId { get; set; }
    public string PlanName { get; set; } = null!;
    public decimal Price { get; set; }            // giá lúc mua

    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string Phase { get; set; } = null!;    // xem MembershipPhase
    public int DaysLeft { get; set; }             // chỉ có ý nghĩa khi Phase = Active

    public int PtSessionsTotal { get; set; }
    public int PtSessionsUsed { get; set; }

    // Giao dịch gần nhất - COD đang chờ thì staff xác nhận ngay tại đây.
    public Guid? PaymentId { get; set; }
    public PaymentMethod? PaymentMethod { get; set; }
    public PaymentStatus? PaymentStatus { get; set; }

    public DateTime CreatedAt { get; set; }
}

// Ô thống kê trên đầu trang, đếm trên TOÀN BỘ đăng ký (không phụ thuộc bộ lọc của bảng).
public class AdminMembershipSummaryDto
{
    public int Active { get; set; }
    public int ExpiringSoon { get; set; }   // đang chạy và còn <= 7 ngày (đã nằm trong Active)
    public int Upcoming { get; set; }
    public int Pending { get; set; }
    public int Expired { get; set; }
    public int Cancelled { get; set; }
}

public class AdminMembershipPaymentDto
{
    public Guid Id { get; set; }
    public decimal Amount { get; set; }
    public PaymentMethod Method { get; set; }
    public PaymentStatus Status { get; set; }
    public string? ProviderTransactionId { get; set; }
    public DateTime? PaidAt { get; set; }
    public DateTime CreatedAt { get; set; }
}

// Các lượt đăng ký khác của cùng hội viên - để thấy gói nối tiếp nhau.
public class AdminMembershipSiblingDto
{
    public Guid Id { get; set; }
    public string PlanName { get; set; } = null!;
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string Phase { get; set; } = null!;
}

// Danh sách gói cho ô lọc "Gói tập". Admin-only /membership-plans không dùng được vì Staff cũng vào trang này.
public class AdminPlanOptionDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = null!;
}

public class AdminMembershipDetailDto : AdminMembershipListItemDto
{
    public int PtSessionsRemaining { get; set; }
    public int PlanDurationDays { get; set; }
    public List<AdminMembershipPaymentDto> Payments { get; set; } = new();
    public List<AdminMembershipSiblingDto> OtherMemberships { get; set; } = new();
}
