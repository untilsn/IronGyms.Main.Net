using IronGyms.Api.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Admin;

// Lớp cha cho mọi controller khu quản trị: quyền khai báo MỘT lần ở đây,
// controller con chỉ cần [Route] riêng. [ApiController] và [Authorize] đều được kế thừa.

/// <summary>Admin và Staff đều gọi được.</summary>
[ApiController]
[Authorize(Roles = AppRoles.AdminOrStaff)]
public abstract class StaffApiController : ControllerBase { }

/// <summary>Chỉ Admin.</summary>
[ApiController]
[Authorize(Roles = AppRoles.Admin)]
public abstract class AdminOnlyApiController : ControllerBase { }
