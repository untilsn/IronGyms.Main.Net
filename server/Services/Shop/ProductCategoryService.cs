using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

public interface IProductCategoryService
{
    // isActive = null -> Admin lấy tất cả; true/false -> lọc đúng trạng thái (giống MembershipPlanService).
    Task<List<ProductCategoryResponseDto>> GetAllAsync(bool? isActive);
    Task<ProductCategoryResponseDto> GetByIdAsync(Guid id, bool includeInactive);
    Task<ProductCategoryResponseDto> CreateAsync(CreateProductCategoryRequestDto dto);
    Task<ProductCategoryResponseDto> UpdateAsync(Guid id, UpdateProductCategoryRequestDto dto);
    Task SoftDeleteAsync(Guid id);
}

public class ProductCategoryService : IProductCategoryService
{
    private readonly AppDbContext _db;

    public ProductCategoryService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<ProductCategoryResponseDto>> GetAllAsync(bool? isActive)
    {
        var query = _db.ProductCategories.AsQueryable();

        if (isActive.HasValue)
            query = query.Where(c => c.IsActive == isActive.Value);

        // Đếm số sản phẩm ACTIVE trong từng danh mục - EF Core dịch được Count() trên
        // navigation collection trong .Select() vì đây là LINQ-to-Entities hợp lệ (khác với
        // việc gọi hàm C# tuỳ ý như MapToDto, lý do đã ghi ở MembershipPlanService/ProductService).
        var categories = await query
            .OrderBy(c => c.Name)
            .Select(c => new ProductCategoryResponseDto
            {
                Id = c.Id,
                Name = c.Name,
                IsActive = c.IsActive,
                ProductCount = c.Products.Count(p => p.IsActive),
                CreatedAt = c.CreatedAt,
            })
            .ToListAsync();

        return categories;
    }

    public async Task<ProductCategoryResponseDto> GetByIdAsync(Guid id, bool includeInactive)
    {
        var category = await _db.ProductCategories
            .Where(c => c.Id == id)
            .Select(c => new ProductCategoryResponseDto
            {
                Id = c.Id,
                Name = c.Name,
                IsActive = c.IsActive,
                ProductCount = c.Products.Count(p => p.IsActive),
                CreatedAt = c.CreatedAt,
            })
            .FirstOrDefaultAsync();

        if (category == null || (!includeInactive && !category.IsActive))
            throw ApiException.NotFound("Không tìm thấy danh mục sản phẩm");

        return category;
    }

    public async Task<ProductCategoryResponseDto> CreateAsync(CreateProductCategoryRequestDto dto)
    {
        var category = new ProductCategory
        {
            Id = Guid.NewGuid(),
            Name = dto.Name,
            IsActive = true,
        };

        _db.ProductCategories.Add(category);
        await _db.SaveChangesAsync();

        return new ProductCategoryResponseDto
        {
            Id = category.Id,
            Name = category.Name,
            IsActive = category.IsActive,
            ProductCount = 0,
            CreatedAt = category.CreatedAt,
        };
    }

    public async Task<ProductCategoryResponseDto> UpdateAsync(Guid id, UpdateProductCategoryRequestDto dto)
    {
        var category = await _db.ProductCategories
            .Include(c => c.Products)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (category == null)
            throw ApiException.NotFound("Không tìm thấy danh mục sản phẩm");

        // Chặn việc ẩn danh mục khi vẫn còn sản phẩm đang bán thuộc danh mục đó -
        // tránh để sản phẩm "mồ côi" danh mục mà client không lọc ra được nữa.
        if (!dto.IsActive && category.Products.Any(p => p.IsActive))
            throw ApiException.BadRequest(
                "Không thể ẩn danh mục khi vẫn còn sản phẩm đang bán thuộc danh mục này");

        category.Name = dto.Name;
        category.IsActive = dto.IsActive;

        await _db.SaveChangesAsync();

        return new ProductCategoryResponseDto
        {
            Id = category.Id,
            Name = category.Name,
            IsActive = category.IsActive,
            ProductCount = category.Products.Count(p => p.IsActive),
            CreatedAt = category.CreatedAt,
        };
    }

    public async Task SoftDeleteAsync(Guid id)
    {
        var category = await _db.ProductCategories
            .Include(c => c.Products)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (category == null)
            throw ApiException.NotFound("Không tìm thấy danh mục sản phẩm");

        if (category.Products.Any(p => p.IsActive))
            throw ApiException.BadRequest(
                "Không thể xoá danh mục khi vẫn còn sản phẩm đang bán thuộc danh mục này");

        // Soft delete - không xoá row thật, vì Product.CategoryId là bắt buộc (không nullable)
        // và OnDelete là Restrict trong AppDbContext, xoá thật sẽ vi phạm FK nếu còn sản phẩm cũ trỏ tới.
        category.IsActive = false;

        await _db.SaveChangesAsync();
    }
}