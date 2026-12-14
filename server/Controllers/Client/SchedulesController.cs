using IronGyms.Api.DTOs;
using IronGyms.Api.Extensions;
using IronGyms.Api.Models;
using IronGyms.Api.Security;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Client;

// Lịch tập PT. Mỗi action tự khai báo role vì endpoint dùng chung cho nhiều vai trò:
//  - Member: đặt lịch, xem lịch / quota của mình, huỷ buổi của mình.
//  - Trainer: huỷ / hoàn thành / vắng mặt các buổi CỦA MÌNH.
//  - Staff/Admin: huỷ hộ, đánh dấu kết quả mọi buổi.
[ApiController]
[Route("api/schedules")]
public class SchedulesController : ControllerBase
{
    private readonly IScheduleService _service;

    public SchedulesController(IScheduleService service)
    {
        _service = service;
    }

    // Đặt 1 hoặc nhiều buổi. Kết quả MỘT PHẦN thành công: Created + Failed (kèm lý do từng buổi).
    // 200 nếu đặt được ít nhất 1 buổi, 400 (cùng cấu trúc body) nếu không buổi nào đặt được.
    [HttpPost]
    [Authorize(Roles = AppRoles.Member)]
    public async Task<IActionResult> Book([FromBody] BookScheduleRequestDto dto)
    {
        var result = await _service.BookAsync(User.GetUserId(), dto);

        var total = result.Created.Count + result.Failed.Count;
        var message = result.Failed.Count == 0
            ? $"Đặt thành công {result.Created.Count} buổi"
            : $"Đặt thành công {result.Created.Count}/{total} buổi";

        var body = new ApiResult<BatchBookingResultDto> { Message = message, Data = result };
        return result.Created.Count == 0 ? BadRequest(body) : Ok(body);
    }

    // Lịch của tôi. ?from=&to= (yyyy-MM-dd, giờ VN, inclusive) và ?status= đều tuỳ chọn.
    [HttpGet("me")]
    [Authorize(Roles = AppRoles.Member)]
    public async Task<IActionResult> GetMine(
        [FromQuery] DateOnly? from, [FromQuery] DateOnly? to, [FromQuery] ScheduleStatus? status)
    {
        var result = await _service.GetMySchedulesAsync(User.GetUserId(), from, to, status);
        return Ok(result);
    }

    // Còn X/Y buổi, hạn gói - theo từng gói PT đang hiệu lực.
    [HttpGet("me/quota")]
    [Authorize(Roles = AppRoles.Member)]
    public async Task<IActionResult> GetMyQuota()
    {
        var result = await _service.GetMyQuotaAsync(User.GetUserId());
        return Ok(result);
    }

    // Huỷ trước giờ tập từ 12 giờ trở lên = huỷ sớm (hoàn buổi), muộn hơn = huỷ muộn (mất buổi).
    // PT huỷ buổi của mình thì luôn hoàn buổi cho hội viên.
    [HttpPost("{id:guid}/cancel")]
    [Authorize(Roles = AppRoles.AnyAuthenticatedActor)]
    public async Task<IActionResult> Cancel(Guid id, [FromBody] CancelScheduleRequestDto? dto)
    {
        var result = await _service.CancelAsync(User.GetUserId(), User.GetRole(), id, dto ?? new CancelScheduleRequestDto());

        return Ok(new ApiResult<CancelScheduleResultDto>
        {
            Message = result.Refunded ? "Đã huỷ và hoàn lại 1 buổi" : "Đã huỷ muộn, buổi này vẫn bị tính",
            Data = result
        });
    }

    // Chỉ khi buổi đang Booked và đã tới giờ bắt đầu.
    [HttpPost("{id:guid}/complete")]
    [Authorize(Roles = AppRoles.TrainerOrStaff)]
    public async Task<IActionResult> Complete(Guid id)
    {
        var result = await _service.CompleteAsync(User.GetUserId(), User.GetRole(), id);
        return Ok(new ApiResult<ScheduleResponseDto> { Message = "Đã đánh dấu hoàn thành buổi tập", Data = result });
    }

    // Chỉ sau giờ bắt đầu 15 phút. Hội viên mất buổi.
    [HttpPost("{id:guid}/no-show")]
    [Authorize(Roles = AppRoles.TrainerOrStaff)]
    public async Task<IActionResult> NoShow(Guid id)
    {
        var result = await _service.NoShowAsync(User.GetUserId(), User.GetRole(), id);
        return Ok(new ApiResult<ScheduleResponseDto> { Message = "Đã đánh dấu hội viên vắng mặt", Data = result });
    }
}
