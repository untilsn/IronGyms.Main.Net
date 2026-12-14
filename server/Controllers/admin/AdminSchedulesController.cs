using IronGyms.Api.Models;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Admin;

// Staff cũng cần xem toàn bộ lịch PT để xử lý tại quầy, không chỉ riêng Admin.
// Huỷ hộ / đánh dấu kết quả dùng chung endpoint /api/schedules/{id}/... (đã cho phép Admin, Staff).
[Route("api/admin/schedules")]
public class AdminSchedulesController : StaffApiController
{
    private readonly IScheduleService _service;

    public AdminSchedulesController(IScheduleService service)
    {
        _service = service;
    }

    // Tất cả tham số đều tuỳ chọn. from/to: yyyy-MM-dd, giờ VN, inclusive.
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] Guid? memberId, [FromQuery] Guid? trainerId,
        [FromQuery] DateOnly? from, [FromQuery] DateOnly? to,
        [FromQuery] ScheduleStatus? status)
    {
        var result = await _service.GetAllAsync(memberId, trainerId, from, to, status);
        return Ok(result);
    }
}
