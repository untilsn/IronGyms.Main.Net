using IronGyms.Api.Security;
using System.Security.Claims;
using IronGyms.Api.DTOs;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Client;

// Không gắn [Authorize] ở class - khách xem sản phẩm/review trước khi mua cũng hợp lý,
// chỉ endpoint POST review mới cần đăng nhập (gắn riêng ở action đó).
[ApiController]
[Route("api/products")]
public class ProductsController : ControllerBase
{
    private readonly IProductService _service;

    public ProductsController(IProductService service)
    {
        _service = service;
    }

    // Luôn chỉ trả sản phẩm đang bán (IsActive = true) - Client không cần biết sản phẩm nào đã ẩn.
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] ProductQueryParameters query)
    {
        var result = await _service.GetAllAsync(query, isActive: true);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await _service.GetByIdAsync(id, includeInactive: false);
        return Ok(result);
    }

    [HttpGet("{id:guid}/reviews")]
    public async Task<IActionResult> GetReviews(Guid id, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
    {
        var result = await _service.GetReviewsAsync(id, page, pageSize);
        return Ok(result);
    }

    [HttpPost("{id:guid}/reviews")]
    [Authorize(Roles = AppRoles.Member)]
    public async Task<IActionResult> AddReview(Guid id, [FromBody] CreateProductReviewRequestDto dto)
    {
        var userId = GetCurrentUserId();
        var result = await _service.AddReviewAsync(id, userId, dto);
        return Ok(result);
    }

    // TODO: xác nhận cách ProfileController/PaymentsController hiện tại đọc userId từ JWT -
    // nếu khác cách này (vd đọc claim "sub" trực tiếp thay vì qua NameIdentifier), đồng bộ lại.
    private Guid GetCurrentUserId()
    {
        var idClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.Parse(idClaim!);
    }
}