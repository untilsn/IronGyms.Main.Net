using IronGyms.Api.DTOs;
using IronGyms.Api.Extensions;
using IronGyms.Api.Security;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Client;

[ApiController]
[Route("api/orders")]
[Authorize(Roles = AppRoles.Member)]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _service;

    public OrdersController(IOrderService service)
    {
        _service = service;
    }

    [HttpPost("checkout")]
    public async Task<IActionResult> Checkout([FromBody] CheckoutRequestDto dto)
    {
        var result = await _service.CheckoutAsync(User.GetUserId(), dto);
        return Ok(new ApiResult<OrderDetailDto> { Message = "Đặt hàng thành công", Data = result });
    }

    [HttpGet]
    public async Task<IActionResult> GetMyOrders([FromQuery] OrderQueryParameters query)
    {
        var result = await _service.GetMyOrdersAsync(User.GetUserId(), query);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetMyOrderById(Guid id)
    {
        var result = await _service.GetMyOrderByIdAsync(User.GetUserId(), id);
        return Ok(result);
    }

    [HttpPost("{id:guid}/cancel")]
    public async Task<IActionResult> Cancel(Guid id)
    {
        var result = await _service.CancelMyOrderAsync(User.GetUserId(), id);
        return Ok(new ApiResult<OrderDetailDto> { Message = "Đã huỷ đơn hàng", Data = result });
    }
}