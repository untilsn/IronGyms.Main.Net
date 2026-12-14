using IronGyms.Api.DTOs;
using IronGyms.Api.Extensions;
using IronGyms.Api.Security;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Client;

[ApiController]
[Route("api/checkins")]
[Authorize(Roles = AppRoles.Member)]
public class CheckInsController : ControllerBase
{
    private readonly ICheckInService _service;

    public CheckInsController(ICheckInService service)
    {
        _service = service;
    }

    // POST vì mỗi lần gọi sinh mã MỚI và vô hiệu mã cũ. Trang check-in của hội viên gọi khi mở trang
    // và tự gọi lại trước khi hết ExpiresInSeconds.
    [HttpPost("qr")]
    public async Task<IActionResult> IssueQr()
        => Ok(await _service.IssueQrAsync(User.GetUserId()));

    // Lịch sử check-in của tôi. ?from=&to= (yyyy-MM-dd, giờ VN, gồm cả hai đầu; bỏ trống = tất cả),
    // ?method=QrCode|Manual, ?page=&pageSize= (mặc định 10, tối đa 50). Trả { items, totalCount, page, pageSize }.
    [HttpGet("me")]
    public async Task<IActionResult> GetMine([FromQuery] MyCheckInQueryParameters query)
        => Ok(await _service.GetMyHistoryAsync(User.GetUserId(), query));

    // Tổng lượt, lượt / số ngày trong tháng, lần gần nhất - cho các ô thống kê đầu trang.
    [HttpGet("me/summary")]
    public async Task<IActionResult> GetMySummary()
        => Ok(await _service.GetMySummaryAsync(User.GetUserId()));
}
