using System.ComponentModel.DataAnnotations;
using IronGyms.Api.Models;

namespace IronGyms.Api.DTOs;

public class OrderItemResponseDto
{
    public Guid ProductId { get; set; }
    public string ProductName { get; set; } = null!;
    public string? ProductImageUrl { get; set; }   // thêm
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
    public decimal Subtotal { get; set; }
}

// Dùng cho danh sách (nhẹ, không kèm Items) - giống ProductListItemDto vs ProductDetailDto.
public class OrderListItemDto
{
    public Guid Id { get; set; }
    public string OrderCode { get; set; } = null!;
    public OrderStatus Status { get; set; }
    public decimal TotalAmount { get; set; }
    public int ItemCount { get; set; }
    public DateTime CreatedAt { get; set; }

    // Admin cần thấy ngay ở danh sách: ai nhận, nhận kiểu gì, đã thu tiền chưa.
    public string RecipientName { get; set; } = null!;
    public string RecipientPhone { get; set; } = null!;
    public FulfillmentMethod FulfillmentMethod { get; set; }
    public PaymentMethod? PaymentMethod { get; set; }
    public PaymentStatus? PaymentStatus { get; set; }

    // Chỉ có giá trị khi Admin gọi (client xem đơn của chính mình thì không cần field này).
    public string? MemberName { get; set; }
}

public class OrderDetailDto
{
    public Guid Id { get; set; }
    public string OrderCode { get; set; } = null!;
    public OrderStatus Status { get; set; }
    public PaymentMethod? PaymentMethod { get; set; }   // thêm
    public PaymentStatus? PaymentStatus { get; set; }
    public Guid? PaymentId { get; set; }
    public DateTime? PaidAt { get; set; }
    public Guid? MemberId { get; set; }   // để admin bấm sang trang hội viên
    public string RecipientName { get; set; } = null!;
    public string RecipientPhone { get; set; } = null!;
    public FulfillmentMethod FulfillmentMethod { get; set; }
    public string? AddressLine { get; set; }
    public string? Ward { get; set; }
    public string? District { get; set; }
    public string? Province { get; set; }
    public string? Note { get; set; }
    public decimal TotalAmount { get; set; }
    public List<OrderItemResponseDto> Items { get; set; } = new();
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public string? MemberName { get; set; }

    // Chỉ có giá trị ngay sau khi checkout bằng PayPal - client đưa mã này cho popup PayPal để khách duyệt thanh toán.
    public string? PaypalOrderId { get; set; }
}

public class OrderQueryParameters
{
    public OrderStatus? Status { get; set; }

    // Các tham số dưới đây chỉ khu admin dùng.
    // Tìm theo mã đơn, tên/SĐT người nhận, tên hội viên.
    public string? Search { get; set; }
    public FulfillmentMethod? Fulfillment { get; set; }
    // "awaiting": còn chờ thu tiền (đơn chưa huỷ/hoàn tất) | "paid": đã thanh toán.
    public string? Payment { get; set; }
    public DateOnly? From { get; set; }
    public DateOnly? To { get; set; }
    // "newest" (mặc định) | "oldest" | "amount_desc" | "amount_asc"
    public string? Sort { get; set; }

    private int _page = 1;
    public int Page
    {
        get => _page;
        set => _page = value < 1 ? 1 : value;
    }

    private int _pageSize = 10;
    public int PageSize
    {
        get => _pageSize;
        set => _pageSize = value is < 1 or > 100 ? 10 : value;
    }
}

// Checkout không nhận danh sách item - lấy thẳng từ giỏ hàng hiện tại của user,
// chỉ cần biết họ chọn thanh toán kiểu gì.
public class CheckoutRequestDto
{
    [Required]
    public PaymentMethod PaymentMethod { get; set; }

    [Required, MaxLength(100)]
    public string RecipientName { get; set; } = null!;

    [Required, RegularExpression(@"^(0|\+84)\d{9}$", ErrorMessage = "Số điện thoại không hợp lệ")]
    public string RecipientPhone { get; set; } = null!;

    public FulfillmentMethod FulfillmentMethod { get; set; } = FulfillmentMethod.Pickup;

    [MaxLength(200)] public string? AddressLine { get; set; }
    [MaxLength(100)] public string? Ward { get; set; }
    [MaxLength(100)] public string? District { get; set; }
    [MaxLength(100)] public string? Province { get; set; }

    [MaxLength(500)]
    public string? Note { get; set; }
}

public class UpdateOrderStatusRequestDto
{
    [Required]
    public OrderStatus Status { get; set; }
}

// Số liệu đầu trang danh sách đơn của admin.
public class AdminOrderSummaryDto
{
    public int Pending { get; set; }
    public int Confirmed { get; set; }
    public int Ready { get; set; }
    // Đơn còn phải thu tiền (đơn chưa huỷ/hoàn tất, thanh toán còn Pending).
    public int AwaitingPaymentCount { get; set; }
    public decimal AwaitingPaymentAmount { get; set; }
}
