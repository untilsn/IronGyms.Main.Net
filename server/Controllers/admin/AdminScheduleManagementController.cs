using IronGyms.Api.DTOs;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Admin;

// Trang quản trị Lịch PT. Cùng tiền tố api/admin/schedules với AdminSchedulesController (giữ nguyên, vẫn trả
// toàn bộ không phân trang) nhưng mọi action ở đây có đường dẫn con riêng nên không trùng route.
// Huỷ hộ / hoàn thành / vắng mặt: dùng POST api/schedules/{id}/cancel | complete | no-show (đã cho phép Admin, Staff).
[Route("api/admin/schedules")]
public class AdminScheduleManagementController : StaffApiController
{
    private readonly IAdminScheduleService _service;

    public AdminScheduleManagementController(IAdminScheduleService service)
    {
        _service = service;
    }

    // ?search=&memberId=&trainerId=&status=upcoming|awaiting|completed|noshow|cancelled&from=&to=
    // &sort=startTime|memberName|trainerName|createdAt&dir=asc|desc&page=&pageSize=
    // Trả { items, totalCount, page, pageSize }.
    [HttpGet("list")]
    public async Task<IActionResult> GetPaged([FromQuery] AdminScheduleQueryParameters query)
        => Ok(await _service.GetPagedAsync(query));

    // Số liệu các ô thống kê đầu trang.
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
        => Ok(await _service.GetSummaryAsync());

    // Danh sách PT cho ô lọc (Staff cũng dùng được).
    [HttpGet("filter-options")]
    public async Task<IActionResult> GetFilterOptions()
        => Ok(await _service.GetFilterOptionsAsync());
}
