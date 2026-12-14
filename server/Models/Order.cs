namespace IronGyms.Api.Models;

public class Order
{
    public Guid Id { get; set; }
    public Guid MemberId { get; set; } // FK -> MemberDetail.ProfileId
    public string OrderCode { get; set; } = null!; // vd "ORD-20260904-0001"
    public OrderStatus Status { get; set; } = OrderStatus.Pending;
    // Snapshot thông tin người nhận tại thời điểm đặt - không đọc lại từ Profile,
    // vì Profile có thể đổi sau này mà đơn hàng cũ phải giữ nguyên thông tin gốc.
    public string RecipientName { get; set; } = null!;
    public string RecipientPhone { get; set; } = null!;
    public FulfillmentMethod FulfillmentMethod { get; set; } = FulfillmentMethod.Pickup;
    // Chỉ có giá trị khi FulfillmentMethod = Delivery
    public string? AddressLine { get; set; }
    public string? Ward { get; set; }
    public string? District { get; set; }
    public string? Province { get; set; }
    public string? Note { get; set; }
    // Snapshot tổng tiền = sum(OrderItem.Subtotal) tại thời điểm đặt hàng
    public decimal TotalAmount { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    public MemberDetail Member { get; set; } = null!;
    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
}