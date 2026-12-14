using IronGyms.Api.DTOs;
using IronGyms.Api.Models;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Admin;

// Login riêng cho khu admin - chỉ Admin/Staff đăng nhập được, dùng cookie TÁCH BIỆT
// với client (tên + Path khác nhau) để 1 trình duyệt có thể đăng nhập đồng thời cả
// 2 phiên (Member ở /login và Staff ở /admin/login) mà không ghi đè cookie của nhau.
[ApiController]
[Route("api/admin/auth")]
public class AdminAuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly IWebHostEnvironment _env;

    private const string RefreshTokenCookieName = "adminRefreshToken";
    private const string CookiePath = "/api/admin/auth";

    private static readonly UserRole[] AllowedRoles = { UserRole.Admin, UserRole.Staff };

    public AdminAuthController(IAuthService authService, IWebHostEnvironment env)
    {
        _authService = authService;
        _env = env;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto dto)
    {
        var result = await _authService.LoginAsync(dto, AllowedRoles);
        SetRefreshTokenCookie(result.RefreshToken, result.RefreshTokenExpiresAt);
        return Ok(new { accessToken = result.AccessToken, accessTokenExpiresAt = result.AccessTokenExpiresAt });
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh()
    {
        var rawRefreshToken = Request.Cookies[RefreshTokenCookieName];
        if (string.IsNullOrEmpty(rawRefreshToken))
            return Unauthorized(new { message = "Không tìm thấy refresh token" });

        var result = await _authService.RefreshAsync(rawRefreshToken);
        SetRefreshTokenCookie(result.RefreshToken, result.RefreshTokenExpiresAt);
        return Ok(new { accessToken = result.AccessToken, accessTokenExpiresAt = result.AccessTokenExpiresAt });
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var rawRefreshToken = Request.Cookies[RefreshTokenCookieName];
        if (!string.IsNullOrEmpty(rawRefreshToken))
            await _authService.LogoutAsync(rawRefreshToken);

        Response.Cookies.Delete(RefreshTokenCookieName, new CookieOptions { Path = CookiePath });
        return Ok(new { message = "Đã đăng xuất" });
    }

    private void SetRefreshTokenCookie(string rawRefreshToken, DateTime expiresAt)
    {
        Response.Cookies.Append(RefreshTokenCookieName, rawRefreshToken, new CookieOptions
        {
            HttpOnly = true,
            Secure = !_env.IsDevelopment(),
            SameSite = SameSiteMode.Lax,
            Expires = expiresAt,
            Path = CookiePath
        });
    }
}