using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Data;

// Tạo tài khoản Admin đầu tiên cho database mới (production).
// Cấu hình qua User Secrets (local) hoặc biến môi trường (Render):
//   Seed:AdminEmail      (env: Seed__AdminEmail)
//   Seed:AdminPassword   (env: Seed__AdminPassword)
//   Seed:AdminFullName   (env: Seed__AdminFullName, không bắt buộc)
// Thiếu email/password hoặc đã có Admin -> không làm gì. Sau khi tạo xong nên xoá
// Seed__AdminPassword khỏi Render.
public static class AdminSeeder
{
    public static async Task SeedAdminAsync(AppDbContext db, IConfiguration config)
    {
        var email = config["Seed:AdminEmail"]?.Trim();
        var password = config["Seed:AdminPassword"];

        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrEmpty(password))
            return;

        if (await db.Users.AnyAsync(u => u.Role == UserRole.Admin))
            return;

        if (password.Length < 8)
            throw new InvalidOperationException("Seed:AdminPassword phải có ít nhất 8 ký tự.");

        if (await db.Users.AnyAsync(u => u.Email == email))
            throw new InvalidOperationException(
                $"Email '{email}' đã tồn tại với role khác Admin - dùng Seed:AdminEmail khác.");

        var user = new User
        {
            Id = Guid.NewGuid(),
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
            Role = UserRole.Admin,
            IsActive = true,
            IsEmailVerified = true
        };

        var profile = new Profile
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            FullName = config["Seed:AdminFullName"]?.Trim() is { Length: > 0 } name ? name : "Administrator"
        };

        // Admin không có bảng detail riêng (xem Models/Profile.cs).
        db.Users.Add(user);
        db.Profiles.Add(profile);
        await db.SaveChangesAsync();
    }
}
