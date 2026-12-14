using IronGyms.Api.DTOs;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Admin;

[Route("api/admin/product-categories")]
public class AdminProductCategoriesController : StaffApiController
{
    private readonly IProductCategoryService _service;

    public AdminProductCategoriesController(IProductCategoryService service)
    {
        _service = service;
    }

    // isActive không truyền -> lấy TẤT CẢ (kể cả đã ẩn), khác hẳn endpoint public.
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] bool? isActive)
    {
        var result = await _service.GetAllAsync(isActive);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await _service.GetByIdAsync(id, includeInactive: true);
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateProductCategoryRequestDto dto)
    {
        var result = await _service.CreateAsync(dto);
        var body = new ApiResult<ProductCategoryResponseDto> { Message = "Thêm danh mục thành công", Data = result };
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, body);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProductCategoryRequestDto dto)
    {
        var result = await _service.UpdateAsync(id, dto);
        var message = dto.IsActive ? "Đã lưu danh mục" : "Đã ẩn danh mục";
        return Ok(new ApiResult<ProductCategoryResponseDto> { Message = message, Data = result });
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        await _service.SoftDeleteAsync(id);
        return Ok(new { message = "Đã ẩn danh mục" });
    }
}
