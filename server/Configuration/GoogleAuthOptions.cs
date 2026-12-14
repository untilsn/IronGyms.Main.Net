namespace IronGyms.Api.Configuration;

// Bind từ appsettings.json:
// "Authentication": { "Google": { "ClientId": "...", "ClientSecret": "..." } }
// ClientId/ClientSecret lấy ở Google Cloud Console (OAuth client loại Web application).
// ClientSecret để trong User Secrets lúc dev, biến môi trường lúc deploy - KHÔNG commit vào appsettings.json.
public class GoogleAuthOptions
{
    public const string SectionName = "Authentication:Google";

    public string ClientId { get; set; } = string.Empty;
    public string ClientSecret { get; set; } = string.Empty;
}
