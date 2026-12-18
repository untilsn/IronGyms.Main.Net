using IronGyms.Api.Security;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Admin;

// Admin và Staff đều vào được trang Tổng quan, nhưng doanh thu chỉ Admin được thấy:
// Staff vẫn gọi được endpoint này, phần doanh thu trong response là null.
[Route("api/admin/dashboard")]
public class AdminDashboardController : StaffApiController
{
    private readonly IAdminDashboardService _service;

    public AdminDashboardController(IAdminDashboardService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var result = await _service.GetAsync(includeRevenue: User.IsInRole(AppRoles.Admin));
        return Ok(result);
    }
}
