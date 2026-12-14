using IronGyms.Api.DTOs;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Admin;

[Route("api/admin/products")]
public class AdminProductsController : StaffApiController
{
    private readonly IProductService _service;

    public AdminProductsController(IProductService service)
    {
        _service = service;
    }

    // isActive không truyền -> lấy TẤT CẢ (kể cả đã ẩn), khác hẳn endpoint public.
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] ProductQueryParameters query, [FromQuery] bool? isActive)
    {
        var result = await _service.GetAllAsync(query, isActive);
        return Ok(result);
    }

    // Số liệu cho các ô thống kê đầu trang danh sách.
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var result = await _service.GetAdminSummaryAsync();
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await _service.GetByIdForAdminAsync(id);
        return Ok(result);
    }

    [HttpPost]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> Create([FromForm] CreateProductRequestDto dto)
    {
        var result = await _service.CreateAsync(dto);
        var body = new ApiResult<ProductDetailDto> { Message = "Thêm sản phẩm thành công", Data = result };
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, body);
    }

    [HttpPut("{id:guid}")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> Update(Guid id, [FromForm] UpdateProductRequestDto dto)
    {
        var result = await _service.UpdateAsync(id, dto);
        return Ok(new ApiResult<ProductDetailDto> { Message = "Cập nhật sản phẩm thành công", Data = result });
    }

    // Bật/tắt bán mà không phải gửi lại cả form (và không phải upload lại ảnh).
    [HttpPut("{id:guid}/status")]
    public async Task<IActionResult> SetStatus(Guid id, [FromBody] UpdateProductStatusRequestDto dto)
    {
        var result = await _service.SetStatusAsync(id, dto.IsActive);
        var message = dto.IsActive ? "Đã mở bán sản phẩm" : "Đã ẩn sản phẩm";
        return Ok(new ApiResult<ProductDetailDto> { Message = message, Data = result });
    }

    // Soft delete - chỉ ẩn sản phẩm, không xoá row thật (đơn hàng cũ vẫn cần trỏ về).
    // Trả 200 kèm message thay vì 204 để client có message toast.
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        await _service.SoftDeleteAsync(id);
        return Ok(new { message = "Đã ẩn sản phẩm" });
    }
}
