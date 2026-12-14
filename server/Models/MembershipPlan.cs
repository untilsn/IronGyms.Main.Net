namespace IronGyms.Api.Models;

public class MembershipPlan
{
    public Guid Id { get; set; }
    public string Name { get; set; } = null!;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public int DurationDays { get; set; }

    // Số buổi PT kèm gói. 0 = gói thường - loại gói suy ra từ giá trị này (> 0 là gói có PT),
    // không cần thêm enum PlanType nên không lo hai field lệch nhau.
    public int PtSessionCount { get; set; }
    public List<string> Features { get; set; } = new();
    // Nhãn "Đề xuất" ở trang Bảng giá. Server giữ tối đa 1 gói được đánh dấu.
    public bool IsFeatured { get; set; }
    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public ICollection<MemberMembership> MemberMemberships { get; set; } = new List<MemberMembership>();
}