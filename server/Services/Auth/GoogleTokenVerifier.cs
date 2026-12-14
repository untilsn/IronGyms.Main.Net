using System.Text.Json;
using System.Text.Json.Serialization;
using Google.Apis.Auth;
using IronGyms.Api.Configuration;
using IronGyms.Api.Exceptions;
using Microsoft.Extensions.Options;

namespace IronGyms.Api.Services;

// Thông tin đã được Google xác thực - AuthService chỉ làm việc với record này,
// không đụng tới chi tiết gọi Google (dễ thay bằng bản giả khi test).
public record GoogleUserInfo(string Subject, string Email, bool EmailVerified, string? Name, string? Picture);

public interface IGoogleTokenVerifier
{
    // code = authorization code mà popup Google (GIS, flow "auth-code") trả về cho client.
    // Ném ApiException nếu code sai/hết hạn hoặc id_token không hợp lệ.
    Task<GoogleUserInfo> ExchangeCodeAsync(string code, CancellationToken ct = default);
}

public class GoogleTokenVerifier : IGoogleTokenVerifier
{
    private const string TokenEndpoint = "https://oauth2.googleapis.com/token";

    // Khi dùng popup của Google Identity Services, redirect_uri cố định là "postmessage"
    // (không phải URL thật) - nên KHÔNG cần khai báo thêm "Authorized redirect URI" nào trên Google Console.
    private const string PopupRedirectUri = "postmessage";

    private readonly HttpClient _http;
    private readonly GoogleAuthOptions _options;
    private readonly ILogger<GoogleTokenVerifier> _logger;

    public GoogleTokenVerifier(HttpClient http, IOptions<GoogleAuthOptions> options, ILogger<GoogleTokenVerifier> logger)
    {
        _http = http;
        _options = options.Value;
        _logger = logger;
    }

    public async Task<GoogleUserInfo> ExchangeCodeAsync(string code, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(_options.ClientId) || string.IsNullOrWhiteSpace(_options.ClientSecret))
            throw new InvalidOperationException("Chưa cấu hình Authentication:Google:ClientId / ClientSecret.");

        var idToken = await RequestIdTokenAsync(code, ct);

        try
        {
            // Kiểm tra chữ ký, issuer, hạn dùng và đúng audience (= ClientId của app mình).
            var payload = await GoogleJsonWebSignature.ValidateAsync(
                idToken,
                new GoogleJsonWebSignature.ValidationSettings { Audience = new[] { _options.ClientId } });

            return new GoogleUserInfo(
                payload.Subject,
                payload.Email,
                payload.EmailVerified,
                payload.Name,
                payload.Picture);
        }
        catch (InvalidJwtException ex)
        {
            _logger.LogWarning(ex, "Google id_token không hợp lệ");
            throw ApiException.Unauthorized("Không xác thực được tài khoản Google, vui lòng thử lại");
        }
    }

    private async Task<string> RequestIdTokenAsync(string code, CancellationToken ct)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, TokenEndpoint)
        {
            Content = new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["code"] = code,
                ["client_id"] = _options.ClientId,
                ["client_secret"] = _options.ClientSecret,
                ["redirect_uri"] = PopupRedirectUri,
                ["grant_type"] = "authorization_code"
            })
        };

        HttpResponseMessage response;
        try
        {
            response = await _http.SendAsync(request, ct);
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "Không gọi được Google token endpoint");
            throw ApiException.BadGateway("Không kết nối được tới Google, vui lòng thử lại sau");
        }

        using (response)
        {
            var body = await response.Content.ReadAsStringAsync(ct);

            if (!response.IsSuccessStatusCode)
            {
                var error = TryReadError(body);

                // invalid_grant = code sai / đã dùng / hết hạn -> lỗi của người dùng, cho thử lại.
                if (error == "invalid_grant")
                {
                    _logger.LogWarning("Google từ chối authorization code: {Body}", body);
                    throw ApiException.Unauthorized("Phiên đăng nhập Google đã hết hạn, vui lòng thử lại");
                }

                // Còn lại (invalid_client, redirect_uri_mismatch...) là cấu hình sai ở phía mình.
                _logger.LogError("Google token exchange thất bại ({Status}): {Body}", (int)response.StatusCode, body);
                throw ApiException.BadGateway("Đăng nhập Google tạm thời không khả dụng");
            }

            var token = JsonSerializer.Deserialize<GoogleTokenResponse>(body);
            if (string.IsNullOrEmpty(token?.IdToken))
            {
                _logger.LogError("Google token response không có id_token (thiếu scope openid?)");
                throw ApiException.BadGateway("Đăng nhập Google tạm thời không khả dụng");
            }

            return token.IdToken;
        }
    }

    private static string? TryReadError(string body)
    {
        try
        {
            return JsonSerializer.Deserialize<GoogleErrorResponse>(body)?.Error;
        }
        catch (JsonException)
        {
            return null;
        }
    }

    private sealed class GoogleTokenResponse
    {
        [JsonPropertyName("id_token")]
        public string? IdToken { get; set; }
    }

    private sealed class GoogleErrorResponse
    {
        [JsonPropertyName("error")]
        public string? Error { get; set; }
    }
}
