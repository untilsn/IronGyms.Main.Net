using System.ComponentModel.DataAnnotations;

namespace IronGyms.Api.DTOs;

public class CartItemResponseDto
{
    public Guid ProductId { get; set; }
    public string ProductName { get; set; } = null!;
    public string? ProductImageUrl { get; set; }
    public decimal Price { get; set; } // lấy trực tiếp từ Product.Price tại thời điểm GET, không snapshot
    public int Quantity { get; set; }
    public decimal Subtotal => Price * Quantity;
    public int AvailableStock { get; set; } // để client tự cảnh báo nếu Quantity > tồn kho hiện tại
}

public class CartResponseDto
{
    public Guid Id { get; set; }
    public List<CartItemResponseDto> Items { get; set; } = new();
    public int TotalItems => Items.Sum(i => i.Quantity);
    public decimal TotalPrice => Items.Sum(i => i.Subtotal);
}

public class AddCartItemRequestDto
{
    [Required]
    public Guid ProductId { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Số lượng phải lớn hơn 0")]
    public int Quantity { get; set; } = 1;
}

public class UpdateCartItemQuantityRequestDto
{
    // Cho phép 0 - đây là cách client xoá item bằng cách giảm số lượng về 0,
    // không cần gọi riêng endpoint xoá.
    [Range(0, int.MaxValue, ErrorMessage = "Số lượng không hợp lệ")]
    public int Quantity { get; set; }
}