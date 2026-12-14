using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.DTOs.Common;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

public interface IProductService
{
    // isActive = null -> Admin lấy tất cả; true/false -> lọc đúng trạng thái (giống MembershipPlanService).
    Task<PagedResultDto<ProductListItemDto>> GetAllAsync(ProductQueryParameters query, bool? isActive);

    Task<ProductDetailDto> GetByIdAsync(Guid id, bool includeInactive);

    // Chi tiết cho Admin: kèm số liệu bán hàng, lấy được cả sản phẩm đã ẩn.
    Task<AdminProductDetailDto> GetByIdForAdminAsync(Guid id);
    Task<AdminProductSummaryDto> GetAdminSummaryAsync();
    Task<ProductDetailDto> SetStatusAsync(Guid id, bool isActive);
    Task<ProductDetailDto> CreateAsync(CreateProductRequestDto dto);
    Task<ProductDetailDto> UpdateAsync(Guid id, UpdateProductRequestDto dto);
    Task SoftDeleteAsync(Guid id);

    Task<PagedResultDto<ProductReviewResponseDto>> GetReviewsAsync(Guid productId, int page, int pageSize);
    Task<ProductReviewResponseDto> AddReviewAsync(Guid productId, Guid userId, CreateProductReviewRequestDto dto);
}

public class ProductService : IProductService
{
    private readonly AppDbContext _db;
    private readonly ICloudinaryService _cloudinaryService;

    public ProductService(AppDbContext db, ICloudinaryService cloudinaryService)
    {
        _db = db;
        _cloudinaryService = cloudinaryService;
    }

    public async Task<PagedResultDto<ProductListItemDto>> GetAllAsync(ProductQueryParameters q, bool? isActive)
    {
        var query = _db.Products.Include(p => p.Category).AsQueryable();

        if (isActive.HasValue)
            query = query.Where(p => p.IsActive == isActive.Value);

        if (!string.IsNullOrWhiteSpace(q.Search))
            query = query.Where(p =>
                EF.Functions.Like(p.Name, $"%{q.Search}%") ||
                (p.Description != null && EF.Functions.Like(p.Description, $"%{q.Search}%")));

        if (q.CategoryId.HasValue)
            query = query.Where(p => p.CategoryId == q.CategoryId.Value);

        if (q.MinPrice.HasValue)
            query = query.Where(p => p.Price >= q.MinPrice.Value);

        if (q.MaxPrice.HasValue)
            query = query.Where(p => p.Price <= q.MaxPrice.Value);

        // Lọc theo tồn kho (khu admin). Giá trị lạ thì bỏ qua, không lọc.
        query = q.StockStatus switch
        {
            "out" => query.Where(p => p.StockQuantity == 0),
            "low" => query.Where(p => p.StockQuantity > 0 && p.StockQuantity <= ProductStock.LowThreshold),
            "in" => query.Where(p => p.StockQuantity > ProductStock.LowThreshold),
            _ => query,
        };

        query = q.Sort switch
        {
            "price_asc" => query.OrderBy(p => p.Price),
            "price_desc" => query.OrderByDescending(p => p.Price),
            "newest" => query.OrderByDescending(p => p.CreatedAt),
            "oldest" => query.OrderBy(p => p.CreatedAt),
            // "Bán chạy" = tổng số lượng đã bán trong các đơn đã hoàn tất - EF Core dịch được
            // biểu thức Sum trên navigation property này thành subquery SQL, không cần vòng lặp tay.
            // GIẢ ĐỊNH: OrderItem có Quantity + navigation Order.Status (OrderStatus.Completed).
            "popular" => query.OrderByDescending(p =>
                p.OrderItems
                    .Where(oi => oi.Order.Status == OrderStatus.Completed)
                    .Sum(oi => (int?)oi.Quantity) ?? 0),
            "name_asc" => query.OrderBy(p => p.Name),
            "name_desc" => query.OrderByDescending(p => p.Name),
            "stock_asc" => query.OrderBy(p => p.StockQuantity),
            "stock_desc" => query.OrderByDescending(p => p.StockQuantity),
            _ => query.OrderByDescending(p => p.CreatedAt), // mặc định: mới nhất trước
        };

        var totalCount = await query.CountAsync();

        // Materialize (ToListAsync) TRƯỚC rồi mới map sang DTO bằng LINQ to Objects -
        // đúng lý do đã ghi trong MembershipPlanService: EF Core không dịch được lời gọi
        // hàm C# tuỳ ý (MapToListItemDto) thành SQL nếu gọi trong .Select() ở tầng query.
        var products = await query
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .ToListAsync();

        return new PagedResultDto<ProductListItemDto>
        {
            Items = products.Select(MapToListItemDto).ToList(),
            TotalCount = totalCount,
            Page = q.Page,
            PageSize = q.PageSize,
        };
    }

    public async Task<ProductDetailDto> GetByIdAsync(Guid id, bool includeInactive)
    {
        var product = await _db.Products.Include(p => p.Category).FirstOrDefaultAsync(p => p.Id == id);

        if (product == null || (!includeInactive && !product.IsActive))
            throw ApiException.NotFound("Không tìm thấy sản phẩm");

        return MapToDetailDto(product);
    }

    public async Task<AdminProductDetailDto> GetByIdForAdminAsync(Guid id)
    {
        var product = await _db.Products.Include(p => p.Category).FirstOrDefaultAsync(p => p.Id == id);
        if (product == null)
            throw ApiException.NotFound("Không tìm thấy sản phẩm");

        // Chỉ tính đơn đã hoàn tất. Dùng 3 truy vấn tổng hợp đơn giản thay vì GroupBy lồng Distinct
        // để EF Core luôn dịch được sang SQL.
        var soldItems = _db.OrderItems
            .Where(oi => oi.ProductId == id && oi.Order.Status == OrderStatus.Completed);

        var soldQuantity = await soldItems.SumAsync(oi => (int?)oi.Quantity) ?? 0;
        var revenue = await soldItems.SumAsync(oi => (decimal?)(oi.UnitPrice * oi.Quantity)) ?? 0m;
        var orderCount = await soldItems.Select(oi => oi.OrderId).Distinct().CountAsync();

        return new AdminProductDetailDto
        {
            Id = product.Id,
            Name = product.Name,
            Description = product.Description,
            Price = product.Price,
            StockQuantity = product.StockQuantity,
            ImageUrl = product.ImageUrl,
            IsActive = product.IsActive,
            CategoryId = product.CategoryId,
            CategoryName = product.Category.Name,
            AverageRating = product.AverageRating,
            ReviewCount = product.ReviewCount,
            CreatedAt = product.CreatedAt,
            UpdatedAt = product.UpdatedAt,
            SoldQuantity = soldQuantity,
            Revenue = revenue,
            OrderCount = orderCount,
        };
    }

    public async Task<AdminProductSummaryDto> GetAdminSummaryAsync()
    {
        return new AdminProductSummaryDto
        {
            Total = await _db.Products.CountAsync(),
            Active = await _db.Products.CountAsync(p => p.IsActive),
            // Hết/sắp hết hàng mà đã ẩn thì không cần xử lý nên không đếm.
            LowStock = await _db.Products.CountAsync(p =>
                p.IsActive && p.StockQuantity > 0 && p.StockQuantity <= ProductStock.LowThreshold),
            OutOfStock = await _db.Products.CountAsync(p => p.IsActive && p.StockQuantity == 0),
        };
    }

    public async Task<ProductDetailDto> SetStatusAsync(Guid id, bool isActive)
    {
        var product = await _db.Products.Include(p => p.Category).FirstOrDefaultAsync(p => p.Id == id);
        if (product == null)
            throw ApiException.NotFound("Không tìm thấy sản phẩm");

        if (isActive && !product.Category.IsActive)
            throw ApiException.BadRequest("Danh mục của sản phẩm đang bị ẩn, hãy mở lại danh mục trước");

        product.IsActive = isActive;
        product.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return MapToDetailDto(product);
    }

    public async Task<ProductDetailDto> CreateAsync(CreateProductRequestDto dto)
    {
        await EnsureCategoryAsync(dto.CategoryId, dto.IsActive);

        var product = new Product
        {
            Id = Guid.NewGuid(),
            CategoryId = dto.CategoryId,
            Name = dto.Name,
            Description = dto.Description,
            Price = dto.Price,
            StockQuantity = dto.StockQuantity,
            IsActive = dto.IsActive,
        };

        // Không có ảnh -> bỏ qua, sản phẩm vẫn tạo bình thường với ImageUrl/ImagePublicId = null.
        // Upload trước khi SaveChanges vì cần URL trả về từ Cloudinary để gán vào entity -
        // nếu SaveChanges lỗi sau đó, ảnh có thể "mồ côi" trên Cloudinary, chấp nhận được
        // (cùng mức độ đánh đổi với comment trong CloudinaryService.DeleteImageAsync).
        if (dto.Image != null)
        {
            var (url, publicId) = await _cloudinaryService.UploadImageAsync(dto.Image, "products");
            product.ImageUrl = url;
            product.ImagePublicId = publicId;
        }

        _db.Products.Add(product);
        await _db.SaveChangesAsync();

        await _db.Entry(product).Reference(p => p.Category).LoadAsync();
        return MapToDetailDto(product);
    }

    public async Task<ProductDetailDto> UpdateAsync(Guid id, UpdateProductRequestDto dto)
    {
        var product = await _db.Products.Include(p => p.Category).FirstOrDefaultAsync(p => p.Id == id);
        if (product == null)
            throw ApiException.NotFound("Không tìm thấy sản phẩm");

        await EnsureCategoryAsync(dto.CategoryId, dto.IsActive);

        var oldImagePublicId = product.ImagePublicId;

        product.CategoryId = dto.CategoryId;
        product.Name = dto.Name;
        product.Description = dto.Description;
        product.Price = dto.Price;
        product.StockQuantity = dto.StockQuantity;
        product.IsActive = dto.IsActive;
        product.UpdatedAt = DateTime.UtcNow;

        // Chỉ thay ảnh khi client gửi file mới - không gửi Image thì giữ nguyên ảnh cũ,
        // tránh buộc phải re-upload ảnh mỗi lần chỉ sửa tên/giá.
        if (dto.Image != null)
        {
            var (url, publicId) = await _cloudinaryService.UploadImageAsync(dto.Image, "products");
            product.ImageUrl = url;
            product.ImagePublicId = publicId;
        }

        await _db.SaveChangesAsync();

        // Cùng nguyên tắc với ProfileService.UpdateAvatarAsync: chỉ xoá ảnh cũ SAU KHI
        // đã lưu ảnh mới thành công vào DB, tránh mất ảnh cũ nếu SaveChanges lỗi giữa chừng.
        if (dto.Image != null && !string.IsNullOrEmpty(oldImagePublicId))
            await _cloudinaryService.DeleteImageAsync(oldImagePublicId);

        await _db.Entry(product).Reference(p => p.Category).LoadAsync();
        return MapToDetailDto(product);
    }

    public async Task SoftDeleteAsync(Guid id)
    {
        var product = await _db.Products.FirstOrDefaultAsync(p => p.Id == id);
        if (product == null)
            throw ApiException.NotFound("Không tìm thấy sản phẩm");

        // Soft delete - không xoá row thật, vì OrderItem/CartItem cũ vẫn cần trỏ về đúng
        // sản phẩm này để hiển thị lịch sử đơn hàng chính xác (giống MembershipPlan).
        product.IsActive = false;
        product.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
    }

    public async Task<PagedResultDto<ProductReviewResponseDto>> GetReviewsAsync(Guid productId, int page, int pageSize)
    {
        var productExists = await _db.Products.AnyAsync(p => p.Id == productId);
        if (!productExists)
            throw ApiException.NotFound("Không tìm thấy sản phẩm");

        var query = _db.ProductReviews
            .Include(r => r.User)
            .ThenInclude(u => u.Profile) // cần Profile để lấy FullName
            .Where(r => r.ProductId == productId)
            .OrderByDescending(r => r.CreatedAt);

        var totalCount = await query.CountAsync();

        var reviews = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PagedResultDto<ProductReviewResponseDto>
        {
            Items = reviews.Select(MapToReviewDto).ToList(),
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize,
        };
    }

    public async Task<ProductReviewResponseDto> AddReviewAsync(
     Guid productId,
     Guid userId,
     CreateProductReviewRequestDto dto)
    {
        var product = await _db.Products
            .FirstOrDefaultAsync(p => p.Id == productId);

        if (product == null)
            throw ApiException.NotFound("Không tìm thấy sản phẩm");

        var user = await _db.Users
            .Include(u => u.Profile)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null)
            throw ApiException.NotFound("Không tìm thấy người dùng");

        var review = new ProductReview
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            UserId = userId,
            Rating = dto.Rating,
            Comment = dto.Comment,
        };

        _db.ProductReviews.Add(review);

        product.AverageRating =
            (product.AverageRating * product.ReviewCount + dto.Rating)
            / (product.ReviewCount + 1);

        product.ReviewCount += 1;

        await _db.SaveChangesAsync();

        return new ProductReviewResponseDto
        {
            Id = review.Id,
            UserId = userId,
            UserFullName = user.Profile?.FullName ?? user.Email,
            Rating = review.Rating,
            Comment = review.Comment,
            CreatedAt = review.CreatedAt,
        };
    }

    // Sản phẩm đang bán thì danh mục phải tồn tại và đang bán, tránh sản phẩm "mồ côi" khỏi bộ lọc danh mục.
    private async Task EnsureCategoryAsync(Guid categoryId, bool productWillBeActive)
    {
        var category = await _db.ProductCategories.FirstOrDefaultAsync(c => c.Id == categoryId);
        if (category == null)
            throw ApiException.NotFound("Không tìm thấy danh mục sản phẩm");

        if (productWillBeActive && !category.IsActive)
            throw ApiException.BadRequest("Danh mục đang bị ẩn, hãy mở lại danh mục hoặc chọn danh mục khác");
    }

    private static ProductListItemDto MapToListItemDto(Product p) => new()
    {
        Id = p.Id,
        Name = p.Name,
        Price = p.Price,
        ImageUrl = p.ImageUrl,
        CategoryId = p.CategoryId,
        CategoryName = p.Category.Name,
        AverageRating = p.AverageRating,
        ReviewCount = p.ReviewCount,
        StockQuantity = p.StockQuantity,
        IsActive = p.IsActive,
        CreatedAt = p.CreatedAt,
    };

    private static ProductDetailDto MapToDetailDto(Product p) => new()
    {
        Id = p.Id,
        Name = p.Name,
        Description = p.Description,
        Price = p.Price,
        StockQuantity = p.StockQuantity,
        ImageUrl = p.ImageUrl,
        IsActive = p.IsActive,
        CategoryId = p.CategoryId,
        CategoryName = p.Category.Name,
        AverageRating = p.AverageRating,
        ReviewCount = p.ReviewCount,
        CreatedAt = p.CreatedAt,
        UpdatedAt = p.UpdatedAt,
    };

    private static ProductReviewResponseDto MapToReviewDto(ProductReview r) => new()
    {
        Id = r.Id,
        UserId = r.UserId,
        UserFullName = r.User.Profile?.FullName ?? r.User.Email,
        Rating = r.Rating,
        Comment = r.Comment,
        CreatedAt = r.CreatedAt,
    };
}