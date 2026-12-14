using IronGyms.Api.Models;

namespace IronGyms.Api.DTOs;

public class ProductRevenueQueryParameters
{
    // Khoảng ngày theo giờ Việt Nam, gồm cả ngày From và ngày To. Bỏ trống = toàn thời gian.
    public DateOnly? From { get; set; }
    public DateOnly? To { get; set; }
}

public class ProductSalesQueryParameters : ProductRevenueQueryParameters
{
    public string? Status { get; set; }   // paid | pending | returned; bỏ trống = tất cả

    private int _page = 1;
    public int Page { get => _page; set => _page = value < 1 ? 1 : value; }

    private int _pageSize = 10;
    public int PageSize { get => _pageSize; set => _pageSize = value is < 1 or > 100 ? 10 : value; }
}

// Một dòng hàng trong đơn rơi vào đúng một trạng thái doanh thu.
//  Paid     = đơn đã thu tiền và còn hiệu lực -> DOANH THU.
//  Pending  = đơn còn hiệu lực nhưng chưa thu tiền (COD chờ xác nhận, PayPal chưa capture) -> chưa phải doanh thu.
//  Returned = đã thu tiền nhưng đơn bị huỷ, hoặc giao dịch đã hoàn tiền -> không tính doanh thu, cần đối soát.
// None (đơn huỷ chưa thu, thanh toán thất bại) không thuộc báo cáo.
public enum SaleStatus
{
    None = 0,
    Paid = 1,
    Pending = 2,
    Returned = 3,
}

public class ProductRevenueSummaryDto
{
    public decimal Revenue { get; set; }
    public int UnitsSold { get; set; }
    public int OrderCount { get; set; }
    public decimal AverageOrderValue { get; set; }   // Revenue / OrderCount (phần của sản phẩm trong đơn)

    public decimal PendingAmount { get; set; }
    public int PendingOrders { get; set; }

    public decimal ReturnedAmount { get; set; }
    public int ReturnedOrders { get; set; }
}

// Một điểm của biểu đồ. Date là ngày (giờ VN) hoặc ngày đầu tháng khi Granularity = "month".
public class RevenuePointDto
{
    public DateOnly Date { get; set; }
    public decimal Revenue { get; set; }
    public int UnitsSold { get; set; }
    public int OrderCount { get; set; }
}

public class RevenueSeriesDto
{
    public string Granularity { get; set; } = "day";   // day | month
    public List<RevenuePointDto> Points { get; set; } = new();
}

public class CategoryRevenueDto
{
    public Guid CategoryId { get; set; }
    public string CategoryName { get; set; } = null!;
    public int UnitsSold { get; set; }
    public decimal Revenue { get; set; }
    public double RevenueShare { get; set; }   // % trên tổng doanh thu sản phẩm trong kỳ (0-100)
}

// Một dòng = một sản phẩm (kể cả sản phẩm chưa bán được hoặc đã ngừng bán).
public class ProductRevenueItemDto
{
    public Guid ProductId { get; set; }
    public string ProductName { get; set; } = null!;
    public string? ImageUrl { get; set; }
    public Guid CategoryId { get; set; }
    public string CategoryName { get; set; } = null!;

    // Giá và tồn kho HIỆN TẠI. Doanh thu không tính từ giá này mà cộng từ giá lúc bán (OrderItem.UnitPrice),
    // nên đổi giá về sau không làm sai doanh thu cũ.
    public decimal CurrentPrice { get; set; }
    public int StockQuantity { get; set; }
    public bool IsActive { get; set; }

    public int UnitsSold { get; set; }
    public decimal Revenue { get; set; }
    public int OrderCount { get; set; }
    public decimal AveragePrice { get; set; }   // Revenue / UnitsSold
    public double RevenueShare { get; set; }
    public DateTime? LastSoldAt { get; set; }

    public int PendingUnits { get; set; }
    public decimal PendingAmount { get; set; }
    public int ReturnedUnits { get; set; }
    public decimal ReturnedAmount { get; set; }
}

public class ProductRevenueOverviewDto
{
    public ProductRevenueSummaryDto Summary { get; set; } = new();
    public RevenueSeriesDto Series { get; set; } = new();
    public List<CategoryRevenueDto> Categories { get; set; } = new();
    public List<ProductRevenueItemDto> Products { get; set; } = new();
}

public class ProductRevenueDetailDto
{
    public Guid ProductId { get; set; }
    public string ProductName { get; set; } = null!;
    public string? ImageUrl { get; set; }
    public Guid CategoryId { get; set; }
    public string CategoryName { get; set; } = null!;
    public decimal CurrentPrice { get; set; }
    public int StockQuantity { get; set; }
    public bool IsActive { get; set; }

    public decimal AveragePrice { get; set; }
    public double RevenueShare { get; set; }   // % trên tổng doanh thu MỌI sản phẩm trong cùng kỳ
    public DateTime? LastSoldAt { get; set; }

    public ProductRevenueSummaryDto Summary { get; set; } = new();
    public RevenueSeriesDto Series { get; set; } = new();
}

public class ProductSaleLineDto
{
    public Guid OrderId { get; set; }
    public string OrderCode { get; set; } = null!;
    public string MemberName { get; set; } = null!;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }   // giá lúc bán
    public decimal Amount { get; set; }
    public SaleStatus Status { get; set; }
    public OrderStatus OrderStatus { get; set; }
    public DateTime At { get; set; }         // ngày thu tiền; chưa thu thì ngày đặt (UTC)
}
