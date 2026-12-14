namespace IronGyms.Api.Models;

public class MemberMembership
{
    public Guid Id { get; set; }
    public Guid MemberId { get; set; } // FK -> MemberDetail.ProfileId
    public Guid MembershipPlanId { get; set; }

    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public MembershipStatus Status { get; set; }

    // Snapshot giá tại thời điểm mua, vì giá của MembershipPlan có thể đổi sau này
    public decimal Price { get; set; }

    // Snapshot số buổi PT lúc mua (chép từ MembershipPlan.PtSessionCount) - admin sửa gói sau này
    // không được làm đổi quyền lợi của người đã mua. Số buổi ĐÃ DÙNG không lưu cột riêng mà tính
    // từ bảng TrainingSchedules (Status != Cancelled) để không bao giờ lệch.
    public int PtSessionsTotal { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public MemberDetail Member { get; set; } = null!;
    public MembershipPlan MembershipPlan { get; set; } = null!;
    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
    public ICollection<TrainingSchedule> TrainingSchedules { get; set; } = new List<TrainingSchedule>();
}