namespace IronGyms.Api.Configuration;

// Bind từ appsettings.json:
// "PayPal": { "ClientId": "...", "ClientSecret": "...", "BaseUrl": "https://api-m.sandbox.paypal.com",
//             "ReturnUrl": "...", "CancelUrl": "..." }
// ClientSecret để trong User Secrets lúc dev - không commit vào appsettings.json.
// Đổi BaseUrl thành https://api-m.paypal.com khi lên Production (hiện đang trỏ Sandbox để test).
public class PayPalOptions
{
    public const string SectionName = "PayPal";

    public string ClientId { get; set; } = null!;
    public string ClientSecret { get; set; } = null!;
    public string BaseUrl { get; set; } = "https://api-m.sandbox.paypal.com";

    // Trang phía client mà PayPal redirect về sau khi khách duyệt/huỷ thanh toán.
    public string ReturnUrl { get; set; } = null!;
    public string CancelUrl { get; set; } = null!;

    // Giá trong hệ thống là VND nhưng PayPal sandbox thanh toán bằng USD: USD = VND / VndToUsdRate.
    public decimal VndToUsdRate { get; set; } = 25000m;

    // Tài khoản người mua (Personal) của PayPal Sandbox dùng chung - hiển thị ở trang thanh toán để ai cũng
    // copy được. Chỉ được trả ra client khi BaseUrl là Sandbox (xem IsSandbox), lên Production tự biến mất.
    public PayPalSandboxBuyerOptions? SandboxBuyer { get; set; }

    public bool IsSandbox => BaseUrl.Contains("sandbox", StringComparison.OrdinalIgnoreCase);
}

public class PayPalSandboxBuyerOptions
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}