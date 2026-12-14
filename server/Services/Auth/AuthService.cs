using IronGyms.Api.Configuration;
using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace IronGyms.Api.Services;

public interface IAuthService
{
    // Chỉ dùng cho Member tự đăng ký ở trang client.
    // Staff/Trainer/Admin do Admin tạo tài khoản qua API riêng (chưa làm ở scope này).
    Task<AuthResponseDto> RegisterMemberAsync(RegisterRequestDto dto);

    // Dùng chung cho cả 4 role - frontend tự quyết định route dựa vào Role trả về trong JWT.
    Task<AuthResponseDto> LoginAsync(LoginRequestDto dto, IReadOnlyCollection<UserRole>? allowedRoles = null);

    // Đăng nhập Google - CHỈ dành cho Member ở trang client. Tự tạo tài khoản Member nếu là lần đầu.
    // Không bao giờ liên kết vào tài khoản email+mật khẩu có sẵn, và không áp dụng cho Trainer/Staff/Admin.
    Task<AuthResponseDto> LoginWithGoogleAsync(string code, CancellationToken ct = default);

    Task<AuthResponseDto> RefreshAsync(string rawRefreshToken);

    Task LogoutAsync(string rawRefreshToken);
}

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;
    private readonly ITokenService _tokenService;
    private readonly IGoogleTokenVerifier _googleTokenVerifier;
    private readonly JwtOptions _jwtOptions;

    public AuthService(
        AppDbContext db,
        ITokenService tokenService,
        IGoogleTokenVerifier googleTokenVerifier,
        IOptions<JwtOptions> jwtOptions)
    {
        _db = db;
        _tokenService = tokenService;
        _googleTokenVerifier = googleTokenVerifier;
        _jwtOptions = jwtOptions.Value;
    }

    public async Task<AuthResponseDto> RegisterMemberAsync(RegisterRequestDto dto)
    {
        var emailExists = await _db.Users.AnyAsync(u => u.Email == dto.Email);
        if (emailExists)
            throw ApiException.BadRequest("Email đã được sử dụng");

        var user = new User
        {
            Id = Guid.NewGuid(),
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = UserRole.Member,
            IsActive = true
        };

        var profile = new Profile
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            FullName = dto.FullName,
        };

        var memberDetail = new MemberDetail
        {
            ProfileId = profile.Id
        };

        _db.Users.Add(user);
        _db.Profiles.Add(profile);
        _db.MemberDetails.Add(memberDetail);
        await _db.SaveChangesAsync();

        return await IssueTokensAsync(user);
    }

    public async Task<AuthResponseDto> LoginAsync(LoginRequestDto dto, IReadOnlyCollection<UserRole>? allowedRoles = null)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);

        // Không tách 2 lỗi "sai email" vs "sai password" để tránh lộ thông tin email nào tồn tại.
        if (user == null)
            throw ApiException.Unauthorized("Email hoặc mật khẩu không đúng");

        // Tài khoản tạo bằng Google không có mật khẩu local: báo rõ để người dùng bấm đúng nút Google
        // thay vì thử mật khẩu mãi. Khu admin (allowedRoles) thì không báo, vì Member không thuộc khu đó.
        if (user.PasswordHash == null)
        {
            var isGoogleAccountOfThisArea = user.GoogleId != null
                && (allowedRoles == null || allowedRoles.Contains(user.Role));

            throw isGoogleAccountOfThisArea
                ? ApiException.Forbidden("Tài khoản này đăng ký bằng Google, vui lòng chọn \"Đăng nhập với Google\"")
                : ApiException.Unauthorized("Email hoặc mật khẩu không đúng");
        }

        if (!BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            throw ApiException.Unauthorized("Email hoặc mật khẩu không đúng");

        if (!user.IsActive)
            throw ApiException.Forbidden("Tài khoản đã bị khoá");

        // Chặn đăng nhập sai khu vực (vd Member cố đăng nhập vào trang admin) - check TRƯỚC
        // khi phát hành token, không issue token xong rồi mới từ chối ở tầng controller.
        if (allowedRoles != null && !allowedRoles.Contains(user.Role))
            throw ApiException.Forbidden("Tài khoản không có quyền truy cập khu vực này");

        return await IssueTokensAsync(user);
    }

    public async Task<AuthResponseDto> LoginWithGoogleAsync(string code, CancellationToken ct = default)
    {
        var google = await _googleTokenVerifier.ExchangeCodeAsync(code, ct);

        if (string.IsNullOrWhiteSpace(google.Email) || !google.EmailVerified)
            throw ApiException.BadRequest("Email Google chưa được xác minh, không thể đăng nhập");

        var email = google.Email.Trim().ToLowerInvariant();

        // Ưu tiên tìm theo GoogleId (claim "sub") - định danh cố định của tài khoản Google, không đổi dù đổi email.
        var user = await _db.Users.FirstOrDefaultAsync(u => u.GoogleId == google.Subject, ct);

        if (user == null)
        {
            // Chưa từng đăng nhập Google. Nếu email đã thuộc 1 tài khoản có sẵn thì TỪ CHỐI, không tự liên kết:
            // email Google trùng không chứng minh người này là chủ tài khoản đang có (và yêu cầu là 2 cách đăng nhập tách biệt).
            var emailOwner = await _db.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == email, ct);
            if (emailOwner != null)
                throw BuildEmailTakenException(emailOwner);

            user = await CreateGoogleMemberAsync(google, email, ct);
        }
        else
        {
            // Phòng trường hợp role của tài khoản này bị đổi sau khi tạo (vd Admin đổi Member -> Trainer).
            if (user.Role != UserRole.Member)
                throw ApiException.Forbidden("Tài khoản không có quyền đăng nhập bằng Google");

            if (!user.IsActive)
                throw ApiException.Forbidden("Tài khoản đã bị khoá");
        }

        return await IssueTokensAsync(user);
    }

    public async Task<AuthResponseDto> RefreshAsync(string rawRefreshToken)
    {
        var tokenHash = _tokenService.HashToken(rawRefreshToken);
        var existingToken = await _db.RefreshTokens
            .Include(rt => rt.User)
            .FirstOrDefaultAsync(rt => rt.TokenHash == tokenHash);

        if (existingToken == null)
            throw ApiException.Unauthorized("Refresh token không hợp lệ");

        if (existingToken.IsRevoked)
        {
            // Token đã bị revoke mà vẫn có người dùng lại -> dấu hiệu bị đánh cắp.
            // Revoke toàn bộ refresh token còn sống của user này cho an toàn.
            var activeTokens = await _db.RefreshTokens
                .Where(rt => rt.UserId == existingToken.UserId && rt.RevokedAt == null)
                .ToListAsync();
            foreach (var t in activeTokens) t.RevokedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            throw ApiException.Unauthorized("Refresh token đã bị thu hồi, vui lòng đăng nhập lại");
        }

        if (existingToken.IsExpired)
            throw ApiException.Unauthorized("Refresh token đã hết hạn, vui lòng đăng nhập lại");

        if (!existingToken.User.IsActive)
            throw ApiException.Forbidden("Tài khoản đã bị khoá");

        // Rotation: revoke token cũ, phát hành token mới
        var newRawRefreshToken = _tokenService.GenerateRefreshToken();
        var newTokenHash = _tokenService.HashToken(newRawRefreshToken);
        var newExpiresAt = DateTime.UtcNow.AddDays(_jwtOptions.RefreshTokenExpiryDays);

        existingToken.RevokedAt = DateTime.UtcNow;
        existingToken.ReplacedByTokenHash = newTokenHash;

        var newRefreshToken = new RefreshToken
        {
            Id = Guid.NewGuid(),
            UserId = existingToken.UserId,
            TokenHash = newTokenHash,
            ExpiresAt = newExpiresAt
        };
        _db.RefreshTokens.Add(newRefreshToken);

        var accessToken = _tokenService.GenerateAccessToken(existingToken.User);
        await _db.SaveChangesAsync();

        return new AuthResponseDto
        {
            AccessToken = accessToken,
            AccessTokenExpiresAt = DateTime.UtcNow.AddMinutes(_jwtOptions.AccessTokenExpiryMinutes),
            RefreshToken = newRawRefreshToken,
            RefreshTokenExpiresAt = newExpiresAt
        };
    }

    public async Task LogoutAsync(string rawRefreshToken)
    {
        var tokenHash = _tokenService.HashToken(rawRefreshToken);
        var token = await _db.RefreshTokens.FirstOrDefaultAsync(rt => rt.TokenHash == tokenHash);

        if (token != null && token.RevokedAt == null)
        {
            token.RevokedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
        }
        // Không throw lỗi nếu token không tồn tại/đã revoke - logout luôn coi như thành công.
    }

    private static ApiException BuildEmailTakenException(User owner)
    {
        if (owner.Role != UserRole.Member)
            return ApiException.Forbidden("Tài khoản Trainer/Staff/Admin không đăng nhập bằng Google, vui lòng dùng email và mật khẩu được cấp");

        if (owner.GoogleId != null)
            return ApiException.Conflict("Email này đã liên kết với một tài khoản Google khác");

        return ApiException.Conflict("Email này đã đăng ký bằng mật khẩu, vui lòng đăng nhập bằng email và mật khẩu");
    }

    private async Task<User> CreateGoogleMemberAsync(GoogleUserInfo google, string email, CancellationToken ct)
    {
        var user = new User
        {
            Id = Guid.NewGuid(),
            Email = email,
            PasswordHash = null,          // không có mật khẩu local -> cũng không có chức năng đổi mật khẩu
            Role = UserRole.Member,       // Google chỉ tạo được Member
            IsActive = true,
            IsEmailVerified = true,       // Google đã xác minh email (kiểm tra ở LoginWithGoogleAsync)
            GoogleId = google.Subject
        };

        var profile = new Profile
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            FullName = string.IsNullOrWhiteSpace(google.Name) ? email.Split('@')[0] : google.Name.Trim(),
            AvatarUrl = google.Picture    // AvatarPublicId để null: ảnh này không nằm trên Cloudinary của mình
        };

        var memberDetail = new MemberDetail { ProfileId = profile.Id };

        _db.Users.Add(user);
        _db.Profiles.Add(profile);
        _db.MemberDetails.Add(memberDetail);

        try
        {
            await _db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            // 2 request "lần đầu đăng nhập Google" chạy song song -> vi phạm unique index (Email/GoogleId).
            throw ApiException.Conflict("Tài khoản đang được khởi tạo, vui lòng thử lại sau giây lát");
        }

        return user;
    }

    private async Task<AuthResponseDto> IssueTokensAsync(User user)
    {
        var accessToken = _tokenService.GenerateAccessToken(user);
        var rawRefreshToken = _tokenService.GenerateRefreshToken();
        var refreshTokenHash = _tokenService.HashToken(rawRefreshToken);
        var refreshExpiresAt = DateTime.UtcNow.AddDays(_jwtOptions.RefreshTokenExpiryDays);

        _db.RefreshTokens.Add(new RefreshToken
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            TokenHash = refreshTokenHash,
            ExpiresAt = refreshExpiresAt
        });
        await _db.SaveChangesAsync();

        return new AuthResponseDto
        {
            AccessToken = accessToken,
            AccessTokenExpiresAt = DateTime.UtcNow.AddMinutes(_jwtOptions.AccessTokenExpiryMinutes),
            RefreshToken = rawRefreshToken,
            RefreshTokenExpiresAt = refreshExpiresAt
        };
    }
}