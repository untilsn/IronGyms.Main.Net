using System.ComponentModel.DataAnnotations;
using IronGyms.Api.Models;

namespace IronGyms.Api.DTOs;

// Thông tin CÔNG KHAI của PT cho member chọn - cố ý không có email/số điện thoại.
// Id = TrainerDetail.ProfileId (chính là trainerId dùng ở slots / đặt lịch).
public class TrainerListItemDto
{
    public Guid Id { get; set; }
    public string FullName { get; set; } = null!;
    public string? AvatarUrl { get; set; }
    public string? Specialization { get; set; }
    public string? Bio { get; set; }
}

// ------------------------------------------------------------------ Admin

public class AdminTrainerListItemDto : TrainerListItemDto
{
    public Guid UserId { get; set; }
    public string Email { get; set; } = null!;
    public string? PhoneNumber { get; set; }
    public bool IsActive { get; set; }

    // PT chưa đặt giờ rảnh thì hội viên không có slot để đặt.
    public bool HasAvailability { get; set; }

    // Buổi đã đặt, chưa diễn ra (Booked và StartTime > now). Khoá PT sẽ huỷ đúng các buổi này.
    public int UpcomingSessionCount { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class AdminTrainerStatsDto
{
    public int CompletedSessions { get; set; }
    public int UpcomingSessions { get; set; }

    // Booked nhưng đã qua giờ kết thúc, đang chờ PT / nhân viên đánh dấu kết quả.
    public int PendingConfirmSessions { get; set; }

    public int CancelledSessions { get; set; }   // Cancelled + LateCancelled
    public int NoShowSessions { get; set; }
    public int MemberCount { get; set; }         // số hội viên khác nhau từng đặt PT này
    public double WeeklyAvailableHours { get; set; }
}

public class AdminTrainerUpcomingSessionDto
{
    public Guid Id { get; set; }
    public Guid MemberId { get; set; }
    public string MemberName { get; set; } = null!;
    public DateTime StartTime { get; set; }      // UTC
    public DateTime EndTime { get; set; }        // UTC
    public string? Notes { get; set; }
}

public class AdminTrainerDetailDto : AdminTrainerListItemDto
{
    public Gender? Gender { get; set; }
    public DateOnly? DateOfBirth { get; set; }
    public string? AddressLine { get; set; }
    public string? Ward { get; set; }
    public string? Province { get; set; }

    public AdminTrainerStatsDto Stats { get; set; } = new();
    public List<AvailabilityItemDto> Availability { get; set; } = new();
    public List<AdminTrainerUpcomingSessionDto> UpcomingSessions { get; set; } = new();
}

// Số liệu cho các ô lọc nhanh đầu trang danh sách.
public class AdminTrainerSummaryDto
{
    public int Total { get; set; }
    public int Active { get; set; }
    public int Locked { get; set; }

    // Đang hoạt động nhưng chưa đặt giờ rảnh.
    public int NoAvailability { get; set; }
}

public class AdminTrainerQueryParameters
{
    public string? Search { get; set; }             // tên, email, số điện thoại, chuyên môn
    public string? AccountStatus { get; set; }      // active | locked
    public string? Availability { get; set; }       // set | none
    public string? Sort { get; set; }               // fullName | email | createdAt | updatedAt | upcoming
    public string? Dir { get; set; }                // asc | desc

    private int _page = 1;
    public int Page { get => _page; set => _page = value < 1 ? 1 : value; }

    private int _pageSize = 10;
    public int PageSize { get => _pageSize; set => _pageSize = value is < 1 or > 100 ? 10 : value; }
}

// Admin tạo tài khoản PT (Member thì tự đăng ký ở /api/auth/register).
public class CreateTrainerRequestDto
{
    [Required, EmailAddress]
    public string Email { get; set; } = null!;

    // Mật khẩu tạm: cùng độ dài tối thiểu với hội viên (CreateAdminMemberRequestDto).
    [Required, MinLength(8, ErrorMessage = "Mật khẩu tối thiểu 8 ký tự")]
    public string Password { get; set; } = null!;

    [Required, MaxLength(100)]
    public string FullName { get; set; } = null!;

    // Không [Required]: chỉ kiểm tra định dạng khi có giá trị.
    [RegularExpression(@"^(0|\+84)\d{9}$", ErrorMessage = "Số điện thoại không hợp lệ")]
    public string? PhoneNumber { get; set; }

    [MaxLength(200)] public string? Specialization { get; set; }
    [MaxLength(2000)] public string? Bio { get; set; }
}

// Email là tên đăng nhập nên không sửa ở đây; mật khẩu do PT tự đổi.
public class UpdateAdminTrainerRequestDto
{
    [Required, MaxLength(100)]
    public string FullName { get; set; } = null!;

    [RegularExpression(@"^(0|\+84)\d{9}$", ErrorMessage = "Số điện thoại không hợp lệ")]
    public string? PhoneNumber { get; set; }

    public Gender? Gender { get; set; }
    public DateOnly? DateOfBirth { get; set; }

    [MaxLength(255)] public string? AddressLine { get; set; }
    [MaxLength(100)] public string? Ward { get; set; }
    [MaxLength(100)] public string? Province { get; set; }

    [MaxLength(200)] public string? Specialization { get; set; }
    [MaxLength(2000)] public string? Bio { get; set; }
}

public class UpdateTrainerStatusRequestDto
{
    public bool IsActive { get; set; }
}

// Một khung giờ rảnh trong tuần. Dùng chung cho request và response.
// DayOfWeek là enum nên JSON dạng chữ như mọi enum khác của project ("Monday"), số 0-6 cũng được chấp nhận.
public class AvailabilityItemDto
{
    public DayOfWeek DayOfWeek { get; set; }

    // Giờ Việt Nam, định dạng "HH:mm" (vd "06:00")
    [Required]
    public string StartTime { get; set; } = null!;

    // Giờ Việt Nam; "11:00" nghĩa là slot cuối bắt đầu lúc 10:00
    [Required]
    public string EndTime { get; set; } = null!;
}

// PUT = ghi đè CẢ TUẦN. Gửi mảng rỗng để xoá hết giờ rảnh.
public class UpdateAvailabilityRequestDto
{
    [Required, MaxLength(50, ErrorMessage = "Tối đa 50 khung giờ")]
    public List<AvailabilityItemDto> Items { get; set; } = new();
}
