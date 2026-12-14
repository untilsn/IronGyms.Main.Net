using IronGyms.Api.Models;

namespace IronGyms.Api.DTOs;

public class RegisterRequestDto
{
    public string Email { get; set; } = null!;
    public string Password { get; set; } = null!;
    public string FullName { get; set; } = null!;

}

public class LoginRequestDto
{
    public string Email { get; set; } = null!;
    public string Password { get; set; } = null!;
}

public class GoogleLoginRequestDto
{
    // Authorization code do popup Google trả về (flow "auth-code" của Google Identity Services).
    [System.ComponentModel.DataAnnotations.Required(ErrorMessage = "Thiếu mã xác thực Google")]
    public string Code { get; set; } = null!;
}

public class RefreshTokenRequestDto
{
    public string RefreshToken { get; set; } = null!;
}

public class AuthResponseDto
{
    public string AccessToken { get; set; } = null!;
    public DateTime AccessTokenExpiresAt { get; set; }

    public string RefreshToken { get; set; } = null!;
    public DateTime RefreshTokenExpiresAt { get; set; }
}