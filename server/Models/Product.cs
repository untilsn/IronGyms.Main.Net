namespace IronGyms.Api.Models;

// Chỉ cần 1 ảnh đại diện/sản phẩm nên không tách bảng ProductImage riêng.
public class Product
{
    public Guid Id { get; set; }
    public Guid CategoryId { get; set; }
    public string Name { get; set; } = null!;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public int StockQuantity { get; set; }
    public string? ImageUrl { get; set; }
    public string? ImagePublicId { get; set; }
    public bool IsActive { get; set; } = true;

    // Cache 2 field này ngay trên Product thay vì tính lại bằng cách JOIN + AVG mỗi lần
    // load danh sách - vì trang Shop load nhiều sản phẩm cùng lúc, tính lại mỗi lần rất tốn.
    // Cập nhật tăng dần (incremental average) mỗi khi có review mới trong ProductService.AddReviewAsync.
    public double AverageRating { get; set; }
    public int ReviewCount { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public ProductCategory Category { get; set; } = null!;
    public ICollection<CartItem> CartItems { get; set; } = new List<CartItem>();
    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    public ICollection<ProductReview> Reviews { get; set; } = new List<ProductReview>();
}