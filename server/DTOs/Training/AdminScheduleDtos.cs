using IronGyms.Api.Models;

namespace IronGyms.Api.DTOs;

// ---------------------------------------------------------------------------------------------
// Trang quản trị Lịch PT (/admin/schedules). File riêng để không đụng ScheduleDtos.cs.
// ---------------------------------------------------------------------------------------------

public class AdminScheduleQueryParameters
{
    // Tên / email / số điện thoại hội viên, hoặc tên PT.
    public string? Search { get; set; }

    // Dùng cho deep link (vd từ trang chi tiết hội viên / PT sang xem lịch của người đó).
    public Guid? MemberId { get; set; }
    public Guid? TrainerId { get; set; }

    // Ngày của giờ BẮT ĐẦU buổi tập, giờ VN, gồm cả hai đầu. Bỏ trống = không giới hạn.
    public DateOnly? From { get; set; }
    public DateOnly? To { get; set; }

    // upcoming | awaiting | completed | noshow | cancelled (xem AdminScheduleService.ApplyStatus). Bỏ trống = tất cả.
    public string? Status { get; set; }

    // startTime (mặc định) | memberName | trainerName | createdAt
    public string? Sort { get; set; }
    public string? Dir { get; set; }          // asc | desc (mặc định desc)

    private int _page = 1;
    public int Page { get => _page; set => _page = value < 1 ? 1 : value; }

    private int _pageSize = 10;
    public int PageSize { get => _pageSize; set => _pageSize = value is < 1 or > 100 ? 10 : value; }
}

public class AdminScheduleListItemDto
{
    public Guid Id { get; set; }
    public DateTime StartTime { get; set; }   // UTC - client tự đổi sang giờ VN
    public DateTime EndTime { get; set; }
    public ScheduleStatus Status { get; set; }
    public string? Notes { get; set; }
    public string? CancelReason { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    public Guid MemberId { get; set; }
    public string MemberName { get; set; } = null!;
    public string MemberEmail { get; set; } = null!;
    public string? MemberPhone { get; set; }
    public string? MemberAvatarUrl { get; set; }

    public Guid TrainerId { get; set; }
    public string TrainerName { get; set; } = null!;
    public string? TrainerAvatarUrl { get; set; }

    // Gói PT bị trừ buổi + số buổi đã dùng/tổng (cùng quy tắc với quota: Status != Cancelled là đã dùng).
    public Guid MemberMembershipId { get; set; }
    public string PlanName { get; set; } = null!;
    public int PtSessionsTotal { get; set; }
    public int PtSessionsUsed { get; set; }
}

// Số liệu các ô thống kê - cùng định nghĩa với bộ lọc status để số ô và số dòng bảng luôn khớp.
public class AdminScheduleSummaryDto
{
    public int Upcoming { get; set; }         // Booked và chưa kết thúc
    public int AwaitingConfirm { get; set; }  // Booked nhưng đã qua giờ kết thúc, chờ PT / nhân viên đánh dấu
    public int Completed { get; set; }
    public int NoShow { get; set; }
    public int Cancelled { get; set; }        // huỷ sớm + huỷ muộn
    public int LateCancelled { get; set; }    // riêng huỷ muộn (đã nằm trong Cancelled)
    public int Today { get; set; }            // buổi bắt đầu hôm nay (giờ VN), chưa huỷ
}

public class AdminScheduleTrainerOptionDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = null!;
    public bool IsActive { get; set; }
}

public class AdminScheduleFilterOptionsDto
{
    // Gồm cả PT đã khoá: lịch cũ của họ vẫn cần lọc được. Staff không gọi được api/admin/trainers nên lấy ở đây.
    public List<AdminScheduleTrainerOptionDto> Trainers { get; set; } = new();
}
