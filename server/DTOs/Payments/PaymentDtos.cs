using IronGyms.Api.Models;

namespace IronGyms.Api.DTOs;

public class PaymentResponseDto
{
    public Guid Id { get; set; }
    public PaymentFor For { get; set; }
    public Guid? MemberMembershipId { get; set; }
    public Guid? OrderId { get; set; }
    public decimal Amount { get; set; }
    public PaymentMethod Method { get; set; }
    public PaymentStatus Status { get; set; }
    public string? ProviderTransactionId { get; set; }
    public DateTime? PaidAt { get; set; }
    public DateTime CreatedAt { get; set; }
}

// Cấu hình công khai để client khởi tạo PayPal SDK. KHÔNG bao giờ chứa ClientSecret.
public class PayPalConfigDto
{
    public string ClientId { get; set; } = string.Empty;
    // "sandbox" | "production"
    public string Environment { get; set; } = "sandbox";
    public decimal VndToUsdRate { get; set; }
    // Chỉ có giá trị ở Sandbox.
    public PayPalSandboxBuyerDto? SandboxBuyer { get; set; }
}

public class PayPalSandboxBuyerDto
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class PayPalOrderResponseDto
{
    public string PaypalOrderId { get; set; } = null!;
}

public class OrderPaymentItemDto
{
    public Guid PaymentId { get; set; }
    public Guid OrderId { get; set; }
    public string OrderCode { get; set; } = null!;
    public OrderStatus OrderStatus { get; set; }
    public int ItemCount { get; set; }
    public decimal Amount { get; set; }
    public PaymentMethod Method { get; set; }
    public PaymentStatus Status { get; set; }
    public DateTime? PaidAt { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class OrderPaymentQueryParameters
{
    public PaymentStatus? Status { get; set; }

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