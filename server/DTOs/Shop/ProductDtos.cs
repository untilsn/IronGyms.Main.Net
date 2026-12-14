using System.ComponentModel.DataAnnotations;

namespace IronGyms.Api.DTOs;

// Dùng cho danh sách (Shop page, Admin list) - nhẹ, không kèm Description dài.
public class ProductListItemDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = null!;
    public decimal Price { get; set; }
    public string? ImageUrl { get; set; }
    public Guid CategoryId { get; set; }
    public string CategoryName { get; set; } = null!;
    public double AverageRating { get; set; }
    public int ReviewCount { get; set; }
    public int StockQuantity { get; set; } // Admin cần thấy tồn kho ngay ở danh sách
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}

// Dùng cho trang chi tiết sản phẩm - đầy đủ, KHÔNG kèm list review
// (review có endpoint + phân trang riêng, xem ProductReviewDtos.cs).
public class ProductDetailDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = null!;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public int StockQuantity { get; set; }
    public string? ImageUrl { get; set; }
    public bool IsActive { get; set; }
    public Guid CategoryId { get; set; }
    public string CategoryName { get; set; } = null!;
    public double AverageRating { get; set; }
    public int ReviewCount { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

// Chi tiết cho Admin: thêm số liệu bán hàng. Tách riêng khỏi ProductDetailDto
// để endpoint public không lộ doanh số.
public class AdminProductDetailDto : ProductDetailDto
{
    // Chỉ tính các đơn đã hoàn tất - đơn chờ xử lý hoặc đã huỷ chưa phải doanh số thật.
    public int SoldQuantity { get; set; }
    public decimal Revenue { get; set; }
    public int OrderCount { get; set; }
}

// Số liệu đầu trang danh sách admin. LowStock/OutOfStock chỉ đếm sản phẩm ĐANG BÁN.
public class AdminProductSummaryDto
{
    public int Total { get; set; }
    public int Active { get; set; }
    public int LowStock { get; set; }
    public int OutOfStock { get; set; }
}

public class UpdateProductStatusRequestDto
{
    public bool IsActive { get; set; }
}

public class CreateProductRequestDto
{
    [Required]
    public Guid CategoryId { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = null!;

    public string? Description { get; set; }

    [Range(0, double.MaxValue)]
    public decimal Price { get; set; }

    [Range(0, int.MaxValue)]
    public int StockQuantity { get; set; }

    public IFormFile? Image { get; set; }

    // Mặc định mở bán ngay; admin có thể tạo ở trạng thái ẩn (nháp) rồi mở bán sau.
    public bool IsActive { get; set; } = true;
}

public class UpdateProductRequestDto : CreateProductRequestDto
{
}