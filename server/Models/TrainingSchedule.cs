namespace IronGyms.Api.Models;

// Tên index/constraint dùng chung giữa AppDbContext (khai báo) và ScheduleService
// (nhận diện lỗi trùng slot qua PostgresException.ConstraintName).
public static class ScheduleConstraints
{
    public const string TrainerSlotIndex = "IX_TrainingSchedules_TrainerId_StartTime";
    public const string MemberSlotIndex = "IX_TrainingSchedules_MemberId_StartTime";
}

// Một buổi tập PT (bảng TrainingSchedules). Đặt cố định (vd 2-4-6 trong 4 tuần) hay tự do đều chỉ là NHIỀU dòng độc lập
// ở bảng này, nên huỷ / vắng / trừ buổi đều theo từng buổi.
public class TrainingSchedule
{
    public Guid Id { get; set; }
    public Guid MemberId { get; set; }            // FK -> MemberDetail.ProfileId
    public Guid TrainerId { get; set; }           // FK -> TrainerDetail.ProfileId
    public Guid MemberMembershipId { get; set; }  // gói PT bị trừ buổi

    // UTC, luôn là đầu giờ (giây = 0). Mỗi slot cố định 60 phút nên StartTime duy nhất là đủ để phát hiện trùng.
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }

    public ScheduleStatus Status { get; set; } = ScheduleStatus.Booked;

    public string? Notes { get; set; }        // ghi chú của hội viên khi đặt (tối đa 500 ký tự)
    public string? CancelReason { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public MemberDetail Member { get; set; } = null!;
    public TrainerDetail Trainer { get; set; } = null!;
    public MemberMembership MemberMembership { get; set; } = null!;
}
