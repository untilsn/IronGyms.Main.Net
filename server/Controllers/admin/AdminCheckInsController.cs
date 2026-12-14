using IronGyms.Api.DTOs;
using IronGyms.Api.Extensions;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Admin;

// Admin + Staff: nhân viên đứng quầy là người dùng chính của màn hình này.
[Route("api/admin/checkins")]
public class AdminCheckInsController : StaffApiController
{
    private readonly ICheckInService _checkIns;
    private readonly IAdminCheckInService _admin;

    public AdminCheckInsController(ICheckInService checkIns, IAdminCheckInService admin)
    {
        _checkIns = checkIns;
        _admin = admin;
    }

    // ?from=2026-10-26&to=2026-10-26&search=&method=QrCode|Manual&page=&pageSize=   (bỏ trống from/to = hôm nay)
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] CheckInQueryParameters query)
        => Ok(await _admin.GetAllAsync(query));

    // Gợi ý hội viên cho ô nhập tay: ?search=nguyen (tối thiểu 2 ký tự, tối đa 10 kết quả).
    [HttpGet("members")]
    public async Task<IActionResult> SearchMembers([FromQuery] string? search)
        => Ok(await _admin.SearchMembersAsync(search));

    // Máy quét gõ nội dung QR vào ô nhập rồi gửi lên đây.
    [HttpPost("scan")]
    public async Task<IActionResult> Scan([FromBody] ScanCheckInRequestDto dto)
        => Ok(await _checkIns.ScanAsync(dto.Token));

    [HttpPost("manual")]
    public async Task<IActionResult> Manual([FromBody] ManualCheckInRequestDto dto)
        => Ok(await _checkIns.ManualAsync(dto.MemberId, User.GetUserId()));
}
