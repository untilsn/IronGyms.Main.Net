using IronGyms.Api.Extensions;
using IronGyms.Api.Security;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Client;

[ApiController]
[Route("api/dashboard")]
[Authorize(Roles = AppRoles.Member)]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _service;

    public DashboardController(IDashboardService service)
    {
        _service = service;
    }

    // GET trả thẳng data, không bọc ApiResult.
    [HttpGet("member-summary")]
    public async Task<IActionResult> GetMemberSummary()
    {
        var result = await _service.GetMemberSummaryAsync(User.GetUserId());
        return Ok(result);
    }
}