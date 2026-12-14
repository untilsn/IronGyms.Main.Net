using IronGyms.Api.DTOs;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Admin;

// Doanh thu là số liệu nhạy cảm nên chỉ Admin xem được (Staff chỉ làm việc với từng giao dịch ở /payments).
[Route("api/admin/plan-revenue")]
public class AdminPlanRevenueController : AdminOnlyApiController
{
    private readonly IPlanRevenueService _service;

    public AdminPlanRevenueController(IPlanRevenueService service)
    {
        _service = service;
    }

    // ?from=2026-10-01&to=2026-10-31 (giờ VN, gồm cả hai đầu). Bỏ trống = toàn thời gian.
    // Trả đủ mọi gói (số gói ít) - lọc, sắp xếp, phân trang làm ở trình duyệt như trang Gói tập.
    [HttpGet]
    public async Task<IActionResult> Get([FromQuery] PlanRevenueQueryParameters q)
    {
        var result = await _service.GetAsync(q);
        return Ok(result);
    }
}
