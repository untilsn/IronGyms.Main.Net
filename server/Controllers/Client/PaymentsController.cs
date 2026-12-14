using IronGyms.Api.Configuration;
using IronGyms.Api.DTOs;
using IronGyms.Api.Extensions;
using IronGyms.Api.Security;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace IronGyms.Api.Controllers.Client;

[ApiController]
[Route("api/payments")]
[Authorize(Roles = AppRoles.Member)]
public class PaymentsController : ControllerBase
{
    private readonly IPaymentService _service;
    private readonly PayPalOptions _paypal;

    public PaymentsController(IPaymentService service, IOptions<PayPalOptions> paypal)
    {
        _service = service;
        _paypal = paypal.Value;
    }

    // Cấu hình công khai để client nạp PayPal SDK (ClientId là public, ClientSecret không bao giờ trả ra).
    // Tài khoản người mua sandbox dùng chung chỉ có khi đang chạy Sandbox.
    [HttpGet("paypal/config")]
    public IActionResult GetPayPalConfig()
    {
        var buyer = _paypal.SandboxBuyer;
        var showBuyer = _paypal.IsSandbox
            && buyer != null
            && !string.IsNullOrWhiteSpace(buyer.Email)
            && !string.IsNullOrWhiteSpace(buyer.Password);

        return Ok(new PayPalConfigDto
        {
            ClientId = _paypal.ClientId ?? string.Empty,
            Environment = _paypal.IsSandbox ? "sandbox" : "production",
            VndToUsdRate = _paypal.VndToUsdRate,
            SandboxBuyer = showBuyer
                ? new PayPalSandboxBuyerDto { Email = buyer!.Email, Password = buyer.Password }
                : null
        });
    }

    // Tạo phiên PayPal mới cho đơn hàng đang chờ thanh toán (khách đóng popup / muốn thử lại).
    [HttpPost("{id:guid}/paypal-order")]
    public async Task<IActionResult> CreatePayPalOrder(Guid id)
    {
        var result = await _service.CreatePayPalOrderAsync(User.GetUserId(), id);
        return Ok(result);
    }

    // Member gọi sau khi PayPal báo đã duyệt thanh toán (popup đóng với onApprove, hoặc redirect về ReturnUrl).
    [HttpPut("{id:guid}/capture-paypal")]
    public async Task<IActionResult> CapturePayPal(Guid id)
    {
        var result = await _service.CapturePayPalPaymentAsync(User.GetUserId(), id);
        return Ok(new ApiResult<PaymentResponseDto> { Message = "Thanh toán PayPal thành công", Data = result });
    }
    // Lịch sử thanh toán của 1 gói tập - chỉ trả khi gói đó thuộc về chính Member đang đăng nhập.
    [HttpGet("membership/{membershipId:guid}")]
    public async Task<IActionResult> GetMembershipPayments(Guid membershipId)
    {
        var result = await _service.GetMyMembershipPaymentsAsync(User.GetUserId(), membershipId);
        return Ok(result);
    }

    // Lịch sử thanh toán các đơn hàng (sản phẩm) của Member đang đăng nhập.
    [HttpGet("orders")]
    public async Task<IActionResult> GetMyOrderPayments([FromQuery] OrderPaymentQueryParameters query)
    {
        var result = await _service.GetMyOrderPaymentsAsync(User.GetUserId(), query);
        return Ok(result);
    }
}