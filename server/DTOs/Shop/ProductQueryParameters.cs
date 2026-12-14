namespace IronGyms.Api.DTOs;

// [FromQuery] binding tự map từng property theo tên query string,
// gom lại đây thay vì để 7 tham số rời rạc trên chữ ký action cho gọn.
public class ProductQueryParameters
{
    public string? Search { get; set; }
    public Guid? CategoryId { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }

    // "price_asc" | "price_desc" | "newest" | "oldest" | "popular"
    // Admin dùng thêm: "name_asc" | "name_desc" | "stock_asc" | "stock_desc"
    public string? Sort { get; set; }

    // Chỉ khu admin dùng: "in" (trên ngưỡng) | "low" (còn 1..ngưỡng) | "out" (hết hàng).
    public string? StockStatus { get; set; }

    private int _page = 1;
    public int Page
    {
        get => _page;
        set => _page = value < 1 ? 1 : value;
    }

    private int _pageSize = 12;
    public int PageSize
    {
        get => _pageSize;
        // Chặn client truyền pageSize=999999 làm quá tải DB.
        set => _pageSize = value is < 1 or > 100 ? 12 : value;
    }
}

public static class ProductStock
{
    // Còn từ 1 đến ngưỡng này thì coi là "sắp hết hàng". Client mirror hằng số này
    // (LOW_STOCK_THRESHOLD ở client/src/utils/productStatus.js) - đổi thì đổi cả hai.
    public const int LowThreshold = 10;
}