using IronGyms.Api.DTOs;
using IronGyms.Api.Extensions;
using IronGyms.Api.Security;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Client;

// Giỏ hàng chỉ dành cho Member - Trainer/Staff/Admin không mua hàng qua tài khoản của họ.
[ApiController]
[Route("api/cart")]
[Authorize(Roles = AppRoles.Member)]
public class CartController : ControllerBase
{
    private readonly ICartService _service;

    public CartController(ICartService service)
    {
        _service = service;
    }

    // GET trả thẳng data, không bọc ApiResult - theo đúng quy ước đã ghi trong ApiResult<T>.
    [HttpGet]
    public async Task<IActionResult> GetCart()
    {
        var result = await _service.GetCartAsync(User.GetUserId());
        return Ok(result);
    }

    [HttpPost("items")]
    public async Task<IActionResult> AddItem([FromBody] AddCartItemRequestDto dto)
    {
        var result = await _service.AddItemAsync(User.GetUserId(), dto);
        return Ok(new ApiResult<CartResponseDto> { Message = "Đã thêm vào giỏ hàng", Data = result });
    }

    [HttpPut("items/{productId:guid}")]
    public async Task<IActionResult> UpdateItemQuantity(Guid productId, [FromBody] UpdateCartItemQuantityRequestDto dto)
    {
        var result = await _service.UpdateItemQuantityAsync(User.GetUserId(), productId, dto);
        return Ok(new ApiResult<CartResponseDto> { Message = "Đã cập nhật giỏ hàng", Data = result });
    }

    [HttpDelete("items/{productId:guid}")]
    public async Task<IActionResult> RemoveItem(Guid productId)
    {
        var result = await _service.RemoveItemAsync(User.GetUserId(), productId);
        return Ok(new ApiResult<CartResponseDto> { Message = "Đã xoá sản phẩm khỏi giỏ hàng", Data = result });
    }

    [HttpDelete]
    public async Task<IActionResult> ClearCart()
    {
        var result = await _service.ClearCartAsync(User.GetUserId());
        return Ok(new ApiResult<CartResponseDto> { Message = "Đã xoá toàn bộ giỏ hàng", Data = result });
    }
}