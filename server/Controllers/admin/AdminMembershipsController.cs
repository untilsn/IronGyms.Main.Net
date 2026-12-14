using IronGyms.Api.DTOs;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Admin;

// Staff cũng cần xem để đối chiếu lúc khách tới quầy thanh toán, không chỉ riêng Admin.
// Xác nhận thu tiền COD của gói nằm ở PUT api/admin/payments/{id}/confirm-cod.
[Route("api/admin/memberships")]
public class AdminMembershipsController : StaffApiController
{
    private readonly IAdminMembershipService _service;

    public AdminMembershipsController(IAdminMembershipService service)
    {
        _service = service;
    }

    // ?status=pending|active|upcoming|expired|cancelled&planId=&method=&search=&from=&to=&sort=&dir=&page=&pageSize=
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] AdminMembershipQueryParameters query)
        => Ok(await _service.GetAllAsync(query));

    // Số liệu các ô thống kê đầu trang.
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
        => Ok(await _service.GetSummaryAsync());

    [HttpGet("plan-options")]
    public async Task<IActionResult> GetPlanOptions()
        => Ok(await _service.GetPlanOptionsAsync());

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
        => Ok(await _service.GetByIdAsync(id));
}
