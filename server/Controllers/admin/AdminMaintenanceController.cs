using IronGyms.Api.Data;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Controllers.Admin;

// Controller tạm - chỉ dùng 1 lần để chuyển ảnh seed từ wwwroot lên Cloudinary.
// Sau khi chạy xong và xác nhận ảnh hiện đúng, có thể xoá controller này
// và xoá thư mục wwwroot/seed-images, không cần giữ lại.
[Route("api/admin/maintenance")]
public class AdminMaintenanceController : AdminOnlyApiController
{
    private readonly AppDbContext _db;
    private readonly ICloudinaryService _cloudinaryService;
    private readonly IWebHostEnvironment _env;

    public AdminMaintenanceController(AppDbContext db, ICloudinaryService cloudinaryService, IWebHostEnvironment env)
    {
        _db = db;
        _cloudinaryService = cloudinaryService;
        _env = env;
    }

    [HttpPost("migrate-seed-images")]
    public async Task<IActionResult> MigrateSeedImages()
    {
        var products = await _db.Products
            .Where(p => p.ImageUrl != null && p.ImageUrl.StartsWith("/seed-images"))
            .ToListAsync();

        var migrated = 0;
        var skipped = new List<string>();

        foreach (var product in products)
        {
            // %20 trong URL phải đổi lại thành dấu cách thường để khớp tên file thật trên đĩa.
            var relativePath = product.ImageUrl!.TrimStart('/').Replace("%20", " ");
            var physicalPath = Path.Combine(_env.WebRootPath, relativePath);

            if (!System.IO.File.Exists(physicalPath))
            {
                skipped.Add(product.Name);
                continue; // không chặn cả batch nếu lỡ thiếu 1 file
            }

            await using var stream = System.IO.File.OpenRead(physicalPath);

            // Dựng IFormFile từ file vật lý trên đĩa để tái dùng đúng ICloudinaryService
            // hiện có (vốn chỉ nhận IFormFile), không cần viết thêm overload riêng.
            var formFile = new FormFile(stream, 0, stream.Length, "image", Path.GetFileName(physicalPath))
            {
                Headers = new HeaderDictionary(),
                ContentType = "image/webp",
            };

            var (url, publicId) = await _cloudinaryService.UploadImageAsync(formFile, "products");

            product.ImageUrl = url;
            product.ImagePublicId = publicId;
            migrated++;
        }

        await _db.SaveChangesAsync();

        return Ok(new
        {
            message = $"Đã chuyển {migrated}/{products.Count} ảnh lên Cloudinary",
            skipped,
        });
    }
}