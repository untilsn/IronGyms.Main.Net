using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

public interface ICartService
{
    Task<CartResponseDto> GetCartAsync(Guid userId);
    Task<CartResponseDto> AddItemAsync(Guid userId, AddCartItemRequestDto dto);
    Task<CartResponseDto> UpdateItemQuantityAsync(Guid userId, Guid productId, UpdateCartItemQuantityRequestDto dto);
    Task<CartResponseDto> RemoveItemAsync(Guid userId, Guid productId);
    Task<CartResponseDto> ClearCartAsync(Guid userId);
}

public class CartService : ICartService
{
    private readonly AppDbContext _db;

    public CartService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<CartResponseDto> GetCartAsync(Guid userId)
    {
        var cart = await GetOrCreateCartAsync(userId);
        return MapToDto(cart);
    }

    public async Task<CartResponseDto> AddItemAsync(Guid userId, AddCartItemRequestDto dto)
    {
        var cart = await GetOrCreateCartAsync(userId);

        var product = await _db.Products.FirstOrDefaultAsync(p => p.Id == dto.ProductId);
        if (product == null || !product.IsActive)
            throw ApiException.NotFound("Không tìm thấy sản phẩm");

        // Query trực tiếp thay vì dò trong cart.Items đã Include từ trước - tránh tình huống
        // dữ liệu bị thay đổi giữa lúc load Cart và lúc ghi, dẫn tới UPDATE nhắm vào row đã không còn đúng.
        var existingItem = await _db.CartItems
            .FirstOrDefaultAsync(i => i.CartId == cart.Id && i.ProductId == dto.ProductId);

        var newQuantity = (existingItem?.Quantity ?? 0) + dto.Quantity;

        if (newQuantity > product.StockQuantity)
            throw ApiException.BadRequest($"Chỉ còn {product.StockQuantity} sản phẩm trong kho");

        if (existingItem != null)
        {
            existingItem.Quantity = newQuantity;
        }
        else
        {
            _db.CartItems.Add(new CartItem
            {
                Id = Guid.NewGuid(),
                CartId = cart.Id,
                ProductId = dto.ProductId,
                Quantity = dto.Quantity,
            });
        }

        cart.UpdatedAt = DateTime.UtcNow;

        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            // Trường hợp hiếm: row vừa bị đổi/xoá bởi request khác ngay giữa lúc xử lý -
            // báo người dùng thử lại, thay vì để lộ lỗi 500 khó hiểu.
            throw ApiException.Conflict("Giỏ hàng vừa được cập nhật ở nơi khác, vui lòng thử lại");
        }

        return await GetCartAsync(userId);
    }

    public async Task<CartResponseDto> UpdateItemQuantityAsync(Guid userId, Guid productId, UpdateCartItemQuantityRequestDto dto)
    {
        var cart = await GetOrCreateCartAsync(userId);

        var item = cart.Items.FirstOrDefault(i => i.ProductId == productId);
        if (item == null)
            throw ApiException.NotFound("Sản phẩm không có trong giỏ hàng");

        // Quantity = 0 -> coi như xoá item, không giữ lại row rác trong CartItems.
        if (dto.Quantity == 0)
        {
            _db.CartItems.Remove(item);
        }
        else
        {
            var product = await _db.Products.FirstOrDefaultAsync(p => p.Id == productId);
            if (product == null || !product.IsActive)
                throw ApiException.NotFound("Không tìm thấy sản phẩm");

            if (dto.Quantity > product.StockQuantity)
                throw ApiException.BadRequest($"Chỉ còn {product.StockQuantity} sản phẩm trong kho");

            item.Quantity = dto.Quantity;
        }

        cart.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return await GetCartAsync(userId);
    }

    public async Task<CartResponseDto> RemoveItemAsync(Guid userId, Guid productId)
    {
        var cart = await GetOrCreateCartAsync(userId);

        var item = cart.Items.FirstOrDefault(i => i.ProductId == productId);
        if (item == null)
            throw ApiException.NotFound("Sản phẩm không có trong giỏ hàng");

        _db.CartItems.Remove(item);
        cart.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return await GetCartAsync(userId);
    }

    public async Task<CartResponseDto> ClearCartAsync(Guid userId)
    {
        var cart = await GetOrCreateCartAsync(userId);

        _db.CartItems.RemoveRange(cart.Items);
        cart.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return new CartResponseDto { Id = cart.Id, Items = new List<CartItemResponseDto>() };
    }

    // Mỗi Member có đúng 1 giỏ hàng sống (unique index trên MemberId) - tạo mới nếu
    // đây là lần đầu họ thêm hàng, không bắt buộc tạo Cart ngay lúc đăng ký.
    private async Task<Cart> GetOrCreateCartAsync(Guid userId)
    {
        var memberId = await GetMemberIdAsync(userId);

        var cart = await _db.Carts
            .Include(c => c.Items)
                .ThenInclude(i => i.Product)   // ← thêm dòng này
            .FirstOrDefaultAsync(c => c.MemberId == memberId);

        if (cart != null)
            return cart;

        cart = new Cart
        {
            Id = Guid.NewGuid(),
            MemberId = memberId,
        };

        _db.Carts.Add(cart);
        await _db.SaveChangesAsync();

        return cart;
    }

    // Cart.MemberId trỏ tới MemberDetail.ProfileId - tức chính là Profile.Id của user đó.
    // Check MemberDetail tồn tại (không chỉ Profile) để chắc chắn user này thật sự có role Member,
    // phòng trường hợp [Authorize(Roles="Member")] bị bypass vì lý do nào đó ở tầng trên.
    private async Task<Guid> GetMemberIdAsync(Guid userId)
    {
        var profile = await _db.Profiles
            .Include(p => p.MemberDetail)
            .FirstOrDefaultAsync(p => p.UserId == userId);

        if (profile?.MemberDetail == null)
            throw ApiException.Forbidden("Chỉ hội viên (Member) mới có giỏ hàng");

        return profile.Id;
    }

    private static CartResponseDto MapToDto(Cart cart)
    {
        return new CartResponseDto
        {
            Id = cart.Id,
            Items = cart.Items.Select(i => new CartItemResponseDto
            {
                ProductId = i.ProductId,
                ProductName = i.Product.Name,
                ProductImageUrl = i.Product.ImageUrl,
                Price = i.Product.Price,
                Quantity = i.Quantity,
                AvailableStock = i.Product.StockQuantity,
            }).ToList(),
        };
    }
}