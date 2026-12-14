using IronGyms.Api.DTOs;
using IronGyms.Api.Extensions;
using IronGyms.Api.Models;
using IronGyms.Api.Security;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Trainer;

// PT tự quản lý lịch của mình. Trainer id luôn lấy từ JWT, không nhận từ client.
[ApiController]
[Route("api/trainers/me")]
[Authorize(Roles = AppRoles.Trainer)]
public class TrainerMeController : ControllerBase
{
    private readonly ITrainerAvailabilityService _availabilityService;
    private readonly IScheduleService _scheduleService;

    public TrainerMeController(ITrainerAvailabilityService availabilityService, IScheduleService scheduleService)
    {
        _availabilityService = availabilityService;
        _scheduleService = scheduleService;
    }

    // Khung giờ rảnh theo thứ trong tuần (Thứ hai đầu tuần).
    [HttpGet("availability")]
    public async Task<IActionResult> GetAvailability()
    {
        var result = await _availabilityService.GetMyAvailabilityAsync(User.GetUserId());
        return Ok(result);
    }

    // Ghi đè CẢ TUẦN. Không đụng tới buổi đã đặt - chỉ ảnh hưởng giờ trống từ nay về sau.
    [HttpPut("availability")]
    public async Task<IActionResult> ReplaceAvailability([FromBody] UpdateAvailabilityRequestDto dto)
    {
        var result = await _availabilityService.ReplaceMyAvailabilityAsync(User.GetUserId(), dto);
        return Ok(new ApiResult<List<AvailabilityItemDto>> { Message = "Đã cập nhật giờ rảnh", Data = result });
    }

    // Lịch dạy của mình. from/to (yyyy-MM-dd, ngày giờ VN, inclusive) BẮT BUỘC, tối đa 31 ngày.
    // Trả kèm tên hội viên và ghi chú; ?status= để lọc.
    [HttpGet("schedules")]
    public async Task<IActionResult> GetSchedules(
        [FromQuery] DateOnly? from, [FromQuery] DateOnly? to, [FromQuery] ScheduleStatus? status)
    {
        var result = await _scheduleService.GetTrainerSchedulesAsync(User.GetUserId(), from, to, status);
        return Ok(result);
    }
}
