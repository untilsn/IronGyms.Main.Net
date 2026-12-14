using System.ComponentModel.DataAnnotations;
using IronGyms.Api.Models;

namespace IronGyms.Api.DTOs;

// Slot trống của PT. StartTime/EndTime là UTC (có hậu tố Z); IsAvailable = false nếu đã có người đặt
// hoặc quá sát giờ (không đủ thời gian đặt trước tối thiểu).
public class SlotDto
{
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public bool IsAvailable { get; set; }
}

// Đặt 1 hoặc nhiều buổi. Đặt lặp (vd thứ 2-4-6 lúc 7h trong 4 tuần) do FE sinh danh sách giờ,
// mỗi giờ là một buổi độc lập.
public class BookScheduleRequestDto
{
    public Guid TrainerId { get; set; }

    // Giờ bắt đầu từng buổi, ISO 8601 UTC (vd "2026-10-12T00:00:00Z" = 07:00 giờ VN)
    [Required, MinLength(1, ErrorMessage = "Cần chọn ít nhất 1 buổi"), MaxLength(60, ErrorMessage = "Tối đa 60 buổi mỗi lần đặt")]
    public List<DateTime> Starts { get; set; } = new();

    [MaxLength(500)]
    public string? Notes { get; set; }
}

public class ScheduleResponseDto
{
    public Guid Id { get; set; }
    public Guid MemberId { get; set; }
    public string MemberName { get; set; } = null!;
    public Guid TrainerId { get; set; }
    public string TrainerName { get; set; } = null!;
    public Guid MemberMembershipId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public ScheduleStatus Status { get; set; }
    public string? Notes { get; set; }
    public string? CancelReason { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class BookingFailureDto
{
    public DateTime StartTime { get; set; }
    public string Reason { get; set; } = null!;
}

// Kết quả MỘT PHẦN thành công: FE báo "đặt được 10/12, 2 buổi bị trùng".
public class BatchBookingResultDto
{
    public List<ScheduleResponseDto> Created { get; set; } = new();
    public List<BookingFailureDto> Failed { get; set; } = new();
}

public class CancelScheduleRequestDto
{
    [MaxLength(500)]
    public string? Reason { get; set; }

    // Chỉ Staff/Admin dùng: true = ép hoàn buổi, false = tính mất buổi, bỏ trống = theo quy tắc 12 giờ.
    public bool? Refund { get; set; }
}

public class CancelScheduleResultDto
{
    // true = huỷ sớm, hoàn lại buổi; false = huỷ muộn, buổi vẫn bị tính
    public bool Refunded { get; set; }
    public ScheduleResponseDto Schedule { get; set; } = null!;
}

// Quota buổi PT theo từng gói PT còn hiệu lực của member.
public class PtQuotaDto
{
    public Guid MemberMembershipId { get; set; }
    public string MembershipPlanName { get; set; } = null!;
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public int Total { get; set; }
    public int Used { get; set; }
    public int Remaining { get; set; }
}
