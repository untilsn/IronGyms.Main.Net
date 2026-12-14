using IronGyms.Api.DTOs;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Admin;

[Route("api/admin/orders")]
public class AdminOrdersController : StaffApiController
{
    private readonly IOrderService _service;

    public AdminOrdersController(IOrderService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] OrderQueryParameters query)
    {
        var result = await _service.GetAllAsync(query);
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
        var result = await _service.GetByIdAsync(id);
        return Ok(result);
    }

    [HttpPut("{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateOrderStatusRequestDto dto)
    {
        var result = await _service.UpdateStatusAsync(id, dto);
        return Ok(new ApiResult<OrderDetailDto> { Message = "Đã cập nhật trạng thái đơn hàng", Data = result });
    }

    // Staff bấm sau khi thu tiền mặt của khách: ghi nhận thanh toán thành công và hoàn tất đơn.
    [HttpPut("{id:guid}/confirm-cod")]
    public async Task<IActionResult> ConfirmCod(Guid id)
    {
        var result = await _service.ConfirmCodPaymentAsync(id);
        return Ok(new ApiResult<OrderDetailDto> { Message = "Đã xác nhận thu tiền COD, đơn hàng hoàn tất", Data = result });
    }
}
