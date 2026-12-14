using IronGyms.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Client;

// Không gắn [Authorize] - khách cần xem danh mục để lọc sản phẩm trước khi đăng nhập.
[ApiController]
[Route("api/product-categories")]
public class ProductCategoriesController : ControllerBase
{
    private readonly IProductCategoryService _service;

    public ProductCategoriesController(IProductCategoryService service)
    {
        _service = service;
    }

    // Luôn chỉ trả danh mục đang active - Client không cần biết danh mục nào đã ẩn.
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var result = await _service.GetAllAsync(isActive: true);
        return Ok(result);
    }
}