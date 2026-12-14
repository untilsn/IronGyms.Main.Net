using IronGyms.Api.DTOs;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Admin;

// Admin quản lý PT: danh sách, chi tiết, tạo tài khoản, sửa hồ sơ, khoá / mở khoá.
// (Member tự đăng ký ở /api/auth/register; PT đăng nhập bằng /api/auth/login như mọi role khác.)
[Route("api/admin/trainers")]
public class AdminTrainersController : AdminOnlyApiController
{
    private readonly IAdminTrainerService _service;
    public AdminTrainersController(IAdminTrainerService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] AdminTrainerQueryParameters query)
        => Ok(await _service.GetAllAsync(query));

    // Số liệu cho các ô lọc nhanh đầu trang danh sách.
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
        => Ok(await _service.GetSummaryAsync());

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
        => Ok(await _service.GetByIdAsync(id));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTrainerRequestDto dto)
    {
        var result = await _service.CreateAsync(dto);
        return StatusCode(StatusCodes.Status201Created,
            new ApiResult<AdminTrainerDetailDto> { Message = "Tạo tài khoản PT thành công", Data = result });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateAdminTrainerRequestDto dto)
    {
        var result = await _service.UpdateAsync(id, dto);
        return Ok(new ApiResult<AdminTrainerDetailDto> { Message = "Đã cập nhật huấn luyện viên", Data = result });
    }

    // Khoá PT: thu hồi mọi phiên đăng nhập và huỷ (hoàn buổi) các buổi sắp tới.
    [HttpPut("{id:guid}/status")]
    public async Task<IActionResult> SetStatus(Guid id, [FromBody] UpdateTrainerStatusRequestDto dto)
    {
        var cancelled = await _service.SetStatusAsync(id, dto.IsActive);

        var message = dto.IsActive ? "Đã mở khoá tài khoản PT"
            : cancelled > 0 ? $"Đã khoá tài khoản PT và huỷ {cancelled} buổi sắp tới"
            : "Đã khoá tài khoản PT";

        return Ok(new ApiResult<object> { Message = message });
    }
}
