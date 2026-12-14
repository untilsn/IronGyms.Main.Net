using System.ComponentModel.DataAnnotations;
using IronGyms.Api.Models;

namespace IronGyms.Api.DTOs;

public enum CheckInOutcome
{
    Admitted,          // đã tạo lượt check-in mới, cho vào
    AlreadyCheckedIn,  // vừa check-in trong khoảng chống trùng, không tạo thêm
    Denied             // không cho vào (xem DenyReason)
}

public class ScanCheckInRequestDto
{
    [Required, StringLength(128)]
    public string Token { get; set; } = null!;
}

public class ManualCheckInRequestDto
{
    public Guid MemberId { get; set; }   // Profile.Id = MemberDetail.ProfileId
}

// Kết quả check-in. Bị từ chối vì gói KHÔNG phải lỗi HTTP: máy quét cần hiện tên + lý do cho staff,
// nên vẫn trả 200 và để client xem Outcome. Message nằm ở ApiResult.Message để toast.
public class CheckInResultDto
{
    public CheckInOutcome Outcome { get; set; }

    // Chỉ có khi Outcome = Denied: PendingPayment | Upcoming | Expired | None (xem MembershipPhase)
    // hoặc AccountInactive (tài khoản bị khoá).
    public string? DenyReason { get; set; }

    public Guid MemberId { get; set; }
    public string MemberName { get; set; } = null!;
    public string? MemberPhone { get; set; }
    public string? MemberAvatarUrl { get; set; }

    // Có khi Admitted (lượt vừa tạo) hoặc AlreadyCheckedIn (lượt trước đó).
    public Guid? CheckInId { get; set; }
    public DateTime? CheckedInAt { get; set; }

    // Gói đã cho phép vào; khi Denied là gói "gần nhất" giải thích lý do (gói chờ thanh toán, sắp bắt đầu, vừa hết hạn).
    public Guid? MembershipId { get; set; }
    public string? PlanName { get; set; }
    public DateOnly? PlanStartDate { get; set; }
    public DateOnly? PlanEndDate { get; set; }
    public int? DaysLeft { get; set; }   // chỉ khi Admitted/AlreadyCheckedIn; 0 = hôm nay là ngày cuối
}

public class QrTokenDto
{
    public string Token { get; set; } = null!;
    public DateTime ExpiresAt { get; set; }
    public int ExpiresInSeconds { get; set; }
}

public class CheckInQueryParameters
{
    public DateOnly? From { get; set; }       // giờ VN, gồm cả hai đầu; bỏ trống cả From và To = hôm nay
    public DateOnly? To { get; set; }
    public string? Search { get; set; }       // tên / email / số điện thoại hội viên
    public CheckInMethod? Method { get; set; }

    private int _page = 1;
    public int Page { get => _page; set => _page = value < 1 ? 1 : value; }

    private int _pageSize = 20;
    public int PageSize { get => _pageSize; set => _pageSize = value is < 1 or > 100 ? 20 : value; }
}

public class CheckInListItemDto
{
    public Guid Id { get; set; }
    public DateTime CheckedInAt { get; set; }   // UTC - client tự đổi sang giờ VN

    public Guid MemberId { get; set; }
    public string MemberName { get; set; } = null!;
    public string? MemberPhone { get; set; }
    public string? MemberAvatarUrl { get; set; }

    // Gói đã cho phép vào lúc đó (snapshot). Null với lượt check-in cũ trước khi có cột này.
    public Guid? MembershipId { get; set; }
    public string? PlanName { get; set; }

    public CheckInMethod Method { get; set; }
    public string? StaffName { get; set; }      // chỉ có với check-in tay do Staff thực hiện
}

// Một dòng gợi ý khi staff tìm hội viên để check-in tay.
public class CheckInMemberOptionDto
{
    public Guid MemberId { get; set; }
    public string FullName { get; set; } = null!;
    public string? Phone { get; set; }
    public string Email { get; set; } = null!;
    public string? AvatarUrl { get; set; }

    public string Phase { get; set; } = null!;  // Active | PendingPayment | Upcoming | Expired | None
    public string? PlanName { get; set; }
    public DateOnly? PlanEndDate { get; set; }
}

// ---------------------------------------------------------------- Lịch sử check-in của hội viên

// Khác CheckInQueryParameters (quầy lễ tân): bỏ trống From/To = TẤT CẢ lượt của chính hội viên, không phải hôm nay.
public class MyCheckInQueryParameters
{
    public DateOnly? From { get; set; }       // giờ VN, gồm cả hai đầu
    public DateOnly? To { get; set; }
    public CheckInMethod? Method { get; set; }

    private int _page = 1;
    public int Page { get => _page; set => _page = value < 1 ? 1 : value; }

    private int _pageSize = 10;
    public int PageSize { get => _pageSize; set => _pageSize = value is < 1 or > 50 ? 10 : value; }
}

// Không trả thông tin nhân viên: hội viên chỉ cần biết vào lúc nào, bằng gói nào, theo cách nào.
public class MyCheckInItemDto
{
    public Guid Id { get; set; }
    public DateTime CheckedInAt { get; set; }   // UTC - client tự đổi sang giờ VN
    public string? PlanName { get; set; }       // null với lượt cũ trước khi có snapshot gói
    public CheckInMethod Method { get; set; }
}

public class MyCheckInSummaryDto
{
    public int TotalCount { get; set; }
    public int ThisMonthCount { get; set; }     // số lượt trong tháng hiện tại (giờ VN)
    public int ThisMonthDays { get; set; }      // số ngày khác nhau có đến tập trong tháng
    public DateTime? LastCheckInAt { get; set; }
}
