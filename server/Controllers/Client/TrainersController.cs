using IronGyms.Api.Security;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Client;

// Phần công khai / dành cho Member: xem danh sách PT và slot trống để chọn giờ.
// Không có [Authorize] ở cấp class (như MembershipPlansController) - từng action tự khai báo.
[ApiController]
[Route("api/trainers")]
public class TrainersController : ControllerBase
{
    private readonly ITrainerService _trainerService;
    private readonly IScheduleService _scheduleService;

    public TrainersController(ITrainerService trainerService, IScheduleService scheduleService)
    {
        _trainerService = trainerService;
        _scheduleService = scheduleService;
    }

    // Chỉ trả PT đang hoạt động, thông tin công khai (không lộ email / số điện thoại).
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var result = await _trainerService.GetPublicListAsync();
        return Ok(result);
    }

    // Slot theo ngày giờ VN (from/to dạng yyyy-MM-dd, inclusive, tối đa 14 ngày), có cờ isAvailable.
    // Bỏ trống thì mặc định 7 ngày kể từ hôm nay.
    [HttpGet("{id:guid}/slots")]
    [Authorize(Roles = AppRoles.Member)]
    public async Task<IActionResult> GetSlots(Guid id, [FromQuery] DateOnly? from, [FromQuery] DateOnly? to)
    {
        var start = from ?? VnTime.TodayLocal();
        var end = to ?? start.AddDays(6);

        var result = await _scheduleService.GetSlotsAsync(id, start, end);
        return Ok(result);
    }
}
