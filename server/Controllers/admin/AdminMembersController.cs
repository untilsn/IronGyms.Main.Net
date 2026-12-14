using IronGyms.Api.DTOs;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Admin;

[Route("api/admin/members")]
public class AdminMembersController : AdminOnlyApiController
{
    private readonly IAdminMemberService _service;
    public AdminMembersController(IAdminMemberService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] AdminMemberQueryParameters query)
        => Ok(await _service.GetAllAsync(query));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
        => Ok(await _service.GetByIdAsync(id));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAdminMemberRequestDto dto)
    {
        var result = await _service.CreateAsync(dto);
        return Ok(new ApiResult<AdminMemberDetailDto> { Message = "Đã thêm hội viên", Data = result });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateAdminMemberRequestDto dto)
    {
        var result = await _service.UpdateAsync(id, dto);
        return Ok(new ApiResult<AdminMemberDetailDto> { Message = "Đã cập nhật hội viên", Data = result });
    }

    [HttpPut("{id:guid}/status")]
    public async Task<IActionResult> SetStatus(Guid id, [FromBody] UpdateMemberStatusRequestDto dto)
    {
        await _service.SetStatusAsync(id, dto.IsActive);
        return Ok(new ApiResult<object> { Message = dto.IsActive ? "Đã mở khoá tài khoản" : "Đã khoá tài khoản" });
    }
}