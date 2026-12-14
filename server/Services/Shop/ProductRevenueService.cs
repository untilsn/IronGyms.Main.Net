using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.DTOs.Common;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

public interface IProductRevenueService
{
    // Tổng quan: số liệu chung, biểu đồ theo thời gian, theo danh mục và MỌI sản phẩm (kể cả chưa bán được).
    Task<ProductRevenueOverviewDto> GetOverviewAsync(ProductRevenueQueryParameters q);
    Task<ProductRevenueDetailDto> GetDetailAsync(Guid productId, ProductRevenueQueryParameters q);
    // Các dòng bán của một sản phẩm, mới nhất trước.
    Task<PagedResultDto<ProductSaleLineDto>> GetSalesAsync(Guid productId, ProductSalesQueryParameters q);
}

// Báo cáo doanh thu theo sản phẩm. Tách khỏi ProductService vì đây là mô hình truy vấn khác hẳn (tổng hợp
// từ OrderItem + Payment), không phải CRUD sản phẩm - cùng cách tách với PlanRevenueService.
//
// Doanh thu của một dòng hàng = UnitPrice * Quantity (GIÁ LÚC BÁN) của đơn đã có giao dịch Success và chưa huỷ,
// tính vào ngày thu tiền. Cách phân loại xem SaleStatus.
//
// Số dòng hàng được kéo về một lần rồi cộng dồn trong bộ nhớ (ProductRevenueCalculator): với quy mô cửa hàng của
// một phòng tập là đủ nhanh, và phần cộng dồn test được mà không cần DB. Nếu cửa hàng lớn lên hàng trăm nghìn
// dòng hàng thì chuyển phần GroupBy xuống SQL.
public class ProductRevenueService : IProductRevenueService
{
    private readonly AppDbContext _db;
    private readonly TimeProvider _time;

    public ProductRevenueService(AppDbContext db, TimeProvider time)
    {
        _db = db;
        _time = time;
    }

    public async Task<ProductRevenueOverviewDto> GetOverviewAsync(ProductRevenueQueryParameters q)
    {
        ValidateRange(q);

        var lines = await LoadLinesAsync(q.From, q.To, productId: null);
        var agg = ProductRevenueCalculator.Aggregate(lines, q.From, q.To, Today());

        // Đi từ danh sách sản phẩm (không đi từ đơn hàng) để sản phẩm chưa bán được vẫn hiện với số 0.
        var products = await _db.Products.AsNoTracking()
            .Select(p => new
            {
                p.Id,
                p.Name,
                p.ImageUrl,
                p.CategoryId,
                CategoryName = p.Category.Name,
                p.Price,
                p.StockQuantity,
                p.IsActive,
            })
            .ToListAsync();

        var categoryNames = await _db.ProductCategories.AsNoTracking()
            .ToDictionaryAsync(c => c.Id, c => c.Name);

        var total = agg.Summary.Revenue;

        var items = products
            .Select(p =>
            {
                agg.Products.TryGetValue(p.Id, out var s);
                var revenue = s?.Revenue ?? 0m;
                var units = s?.Units ?? 0;

                return new ProductRevenueItemDto
                {
                    ProductId = p.Id,
                    ProductName = p.Name,
                    ImageUrl = p.ImageUrl,
                    CategoryId = p.CategoryId,
                    CategoryName = p.CategoryName,
                    CurrentPrice = p.Price,
                    StockQuantity = p.StockQuantity,
                    IsActive = p.IsActive,
                    UnitsSold = units,
                    Revenue = revenue,
                    OrderCount = s?.Orders ?? 0,
                    AveragePrice = units > 0 ? Math.Round(revenue / units, 0) : 0m,
                    RevenueShare = Share(revenue, total),
                    LastSoldAt = s?.LastSoldAt,
                    PendingUnits = s?.PendingUnits ?? 0,
                    PendingAmount = s?.PendingAmount ?? 0m,
                    ReturnedUnits = s?.ReturnedUnits ?? 0,
                    ReturnedAmount = s?.ReturnedAmount ?? 0m,
                };
            })
            .OrderByDescending(x => x.Revenue)
            .ThenBy(x => x.ProductName)
            .ToList();

        var categories = agg.Categories
            .Select(kv => new CategoryRevenueDto
            {
                CategoryId = kv.Key,
                CategoryName = categoryNames.GetValueOrDefault(kv.Key, "Không rõ"),
                UnitsSold = kv.Value.Units,
                Revenue = kv.Value.Revenue,
                RevenueShare = Share(kv.Value.Revenue, total),
            })
            .OrderByDescending(c => c.Revenue)
            .ThenBy(c => c.CategoryName)
            .ToList();

        return new ProductRevenueOverviewDto
        {
            Summary = agg.Summary,
            Series = agg.Series,
            Categories = categories,
            Products = items,
        };
    }

    public async Task<ProductRevenueDetailDto> GetDetailAsync(Guid productId, ProductRevenueQueryParameters q)
    {
        ValidateRange(q);

        var product = await _db.Products.AsNoTracking()
            .Where(p => p.Id == productId)
            .Select(p => new
            {
                p.Id,
                p.Name,
                p.ImageUrl,
                p.CategoryId,
                CategoryName = p.Category.Name,
                p.Price,
                p.StockQuantity,
                p.IsActive,
            })
            .FirstOrDefaultAsync()
            ?? throw ApiException.NotFound("Không tìm thấy sản phẩm");

        var lines = await LoadLinesAsync(q.From, q.To, productId);
        var agg = ProductRevenueCalculator.Aggregate(lines, q.From, q.To, Today());
        agg.Products.TryGetValue(productId, out var stats);

        // Tỷ trọng so với doanh thu của mọi sản phẩm trong cùng kỳ.
        var allRevenue = await QueryRows(q.From, q.To, productId: null)
            .Where(r => r.Status == SaleStatus.Paid)
            .SumAsync(r => (decimal?)r.Amount) ?? 0m;

        var revenue = stats?.Revenue ?? 0m;
        var units = stats?.Units ?? 0;

        return new ProductRevenueDetailDto
        {
            ProductId = product.Id,
            ProductName = product.Name,
            ImageUrl = product.ImageUrl,
            CategoryId = product.CategoryId,
            CategoryName = product.CategoryName,
            CurrentPrice = product.Price,
            StockQuantity = product.StockQuantity,
            IsActive = product.IsActive,
            AveragePrice = units > 0 ? Math.Round(revenue / units, 0) : 0m,
            RevenueShare = Share(revenue, allRevenue),
            LastSoldAt = stats?.LastSoldAt,
            Summary = agg.Summary,
            Series = agg.Series,
        };
    }

    public async Task<PagedResultDto<ProductSaleLineDto>> GetSalesAsync(Guid productId, ProductSalesQueryParameters q)
    {
        ValidateRange(q);

        if (!await _db.Products.AnyAsync(p => p.Id == productId))
            throw ApiException.NotFound("Không tìm thấy sản phẩm");

        var rows = QueryRows(q.From, q.To, productId);

        var status = ParseStatus(q.Status);
        if (status.HasValue)
            rows = rows.Where(r => r.Status == status.Value);

        var totalCount = await rows.CountAsync();

        // ThenBy OrderId để phân trang ổn định khi hai dòng trùng thời điểm.
        var items = await rows
            .OrderByDescending(r => r.At).ThenBy(r => r.OrderId)
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .Select(r => new ProductSaleLineDto
            {
                OrderId = r.OrderId,
                OrderCode = r.OrderCode,
                MemberName = r.MemberName,
                Quantity = r.Quantity,
                UnitPrice = r.UnitPrice,
                Amount = r.Amount,
                Status = r.Status,
                OrderStatus = r.OrderStatus,
                At = r.At,
            })
            .ToListAsync();

        return new PagedResultDto<ProductSaleLineDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = q.Page,
            PageSize = q.PageSize,
        };
    }

    // ---------------------------------------------------------------------------------------------

    private sealed class SaleRow
    {
        public Guid ProductId { get; set; }
        public Guid CategoryId { get; set; }
        public Guid OrderId { get; set; }
        public string OrderCode { get; set; } = null!;
        public string MemberName { get; set; } = null!;
        public OrderStatus OrderStatus { get; set; }
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal Amount { get; set; }
        public DateTime At { get; set; }
        public SaleStatus Status { get; set; }
    }

    // Một query duy nhất định nghĩa "dòng hàng nào thuộc trạng thái nào, tính vào ngày nào" để tổng quan, chi tiết
    // và danh sách dòng bán không thể lệch nhau. Xét theo mọi giao dịch của đơn (không giả định đúng một giao dịch/đơn).
    private IQueryable<SaleRow> QueryRows(DateOnly? from, DateOnly? to, Guid? productId)
    {
        var items = _db.OrderItems.AsNoTracking().AsQueryable();
        if (productId.HasValue)
            items = items.Where(i => i.ProductId == productId.Value);

        var rows = items.Select(i => new SaleRow
        {
            ProductId = i.ProductId,
            CategoryId = i.Product.CategoryId,
            OrderId = i.OrderId,
            OrderCode = i.Order.OrderCode,
            MemberName = i.Order.Member.Profile.FullName,
            OrderStatus = i.Order.Status,
            Quantity = i.Quantity,
            UnitPrice = i.UnitPrice,
            Amount = i.UnitPrice * i.Quantity,

            // Ngày thu tiền nếu đã thu, chưa thu thì ngày đặt hàng (cùng quy ước với doanh thu gói tập).
            At = i.Order.Payments.Any(p => p.Status == PaymentStatus.Success)
                ? i.Order.Payments.Where(p => p.Status == PaymentStatus.Success).Max(p => p.PaidAt ?? p.CreatedAt)
                : i.Order.CreatedAt,

            Status = i.Order.Payments.Any(p => p.Status == PaymentStatus.Refunded)
                ? SaleStatus.Returned
                : i.Order.Payments.Any(p => p.Status == PaymentStatus.Success)
                    ? (i.Order.Status == OrderStatus.Cancelled ? SaleStatus.Returned : SaleStatus.Paid)
                    : (i.Order.Status != OrderStatus.Cancelled
                        && i.Order.Payments.Any(p => p.Status == PaymentStatus.Pending))
                        ? SaleStatus.Pending
                        : SaleStatus.None,
        })
        .Where(r => r.Status != SaleStatus.None);

        // Ngày người dùng chọn là ngày giờ VN -> đổi sang UTC để so với DB; đầu cuối là nửa mở [from, to + 1 ngày).
        if (from.HasValue)
        {
            var fromUtc = VnTime.ToUtc(from.Value, TimeOnly.MinValue);
            rows = rows.Where(r => r.At >= fromUtc);
        }
        if (to.HasValue)
        {
            var toExclusiveUtc = VnTime.ToUtc(to.Value.AddDays(1), TimeOnly.MinValue);
            rows = rows.Where(r => r.At < toExclusiveUtc);
        }

        return rows;
    }

    private async Task<List<SaleLine>> LoadLinesAsync(DateOnly? from, DateOnly? to, Guid? productId)
        => await QueryRows(from, to, productId)
            .Select(r => new SaleLine(r.ProductId, r.CategoryId, r.OrderId, r.Quantity, r.Amount, r.At, r.Status))
            .ToListAsync();

    private DateOnly Today() => DateOnly.FromDateTime(VnTime.ToLocal(_time.GetUtcNow().UtcDateTime));

    private static double Share(decimal part, decimal total)
        => total > 0 ? Math.Round((double)(part / total) * 100, 1) : 0;

    private static void ValidateRange(ProductRevenueQueryParameters q)
    {
        if (q.From.HasValue && q.To.HasValue && q.From > q.To)
            throw ApiException.BadRequest("Ngày bắt đầu không được sau ngày kết thúc");
    }

    private static SaleStatus? ParseStatus(string? status) => status?.Trim().ToLowerInvariant() switch
    {
        null or "" => null,
        "paid" => SaleStatus.Paid,
        "pending" => SaleStatus.Pending,
        "returned" => SaleStatus.Returned,
        _ => throw ApiException.BadRequest("Trạng thái không hợp lệ (paid, pending hoặc returned)"),
    };
}
