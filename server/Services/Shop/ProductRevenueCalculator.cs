using IronGyms.Api.DTOs;

namespace IronGyms.Api.Services;

// Một dòng hàng đã được phân loại (SaleStatus != None). At: ngày thu tiền nếu đã thu, chưa thu thì ngày đặt (UTC).
public record SaleLine(Guid ProductId, Guid CategoryId, Guid OrderId, int Quantity, decimal Amount, DateTime At, SaleStatus Status);

public class ProductStats
{
    public decimal Revenue { get; set; }
    public int Units { get; set; }
    public int Orders { get; set; }
    public DateTime? LastSoldAt { get; set; }
    public int PendingUnits { get; set; }
    public decimal PendingAmount { get; set; }
    public int ReturnedUnits { get; set; }
    public decimal ReturnedAmount { get; set; }
}

public class CategoryStats
{
    public decimal Revenue { get; set; }
    public int Units { get; set; }
}

public record ProductRevenueAggregate(
    ProductRevenueSummaryDto Summary,
    RevenueSeriesDto Series,
    Dictionary<Guid, ProductStats> Products,
    Dictionary<Guid, CategoryStats> Categories);

// Cộng dồn doanh thu từ các dòng hàng. Hàm thuần (không DB, không đồng hồ): "today" do người gọi truyền vào
// nên test được bằng ngày bất kỳ, kể cả ranh giới nửa đêm giờ VN.
public static class ProductRevenueCalculator
{
    // Khoảng ngắn hơn hoặc bằng ngưỡng này vẽ theo ngày, dài hơn thì gộp theo tháng cho biểu đồ đọc được.
    public const int MaxDailyPoints = 92;

    public static ProductRevenueAggregate Aggregate(
        IReadOnlyCollection<SaleLine> lines, DateOnly? from, DateOnly? to, DateOnly today)
    {
        var paid = lines.Where(l => l.Status == SaleStatus.Paid).ToList();

        return new ProductRevenueAggregate(
            Summarize(lines),
            BuildSeries(paid, from, to, today),
            lines.GroupBy(l => l.ProductId).ToDictionary(g => g.Key, g => ProductOf(g)),
            paid.GroupBy(l => l.CategoryId).ToDictionary(g => g.Key, g => new CategoryStats
            {
                Revenue = g.Sum(l => l.Amount),
                Units = g.Sum(l => l.Quantity),
            }));
    }

    public static ProductRevenueSummaryDto Summarize(IEnumerable<SaleLine> lines)
    {
        var all = lines.ToList();
        var paid = all.Where(l => l.Status == SaleStatus.Paid).ToList();
        var pending = all.Where(l => l.Status == SaleStatus.Pending).ToList();
        var returned = all.Where(l => l.Status == SaleStatus.Returned).ToList();

        var revenue = paid.Sum(l => l.Amount);
        var orders = paid.Select(l => l.OrderId).Distinct().Count();

        return new ProductRevenueSummaryDto
        {
            Revenue = revenue,
            UnitsSold = paid.Sum(l => l.Quantity),
            OrderCount = orders,
            AverageOrderValue = orders > 0 ? Math.Round(revenue / orders, 0) : 0m,
            PendingAmount = pending.Sum(l => l.Amount),
            PendingOrders = pending.Select(l => l.OrderId).Distinct().Count(),
            ReturnedAmount = returned.Sum(l => l.Amount),
            ReturnedOrders = returned.Select(l => l.OrderId).Distinct().Count(),
        };
    }

    private static ProductStats ProductOf(IEnumerable<SaleLine> group)
    {
        var list = group.ToList();
        var paid = list.Where(l => l.Status == SaleStatus.Paid).ToList();
        var pending = list.Where(l => l.Status == SaleStatus.Pending).ToList();
        var returned = list.Where(l => l.Status == SaleStatus.Returned).ToList();

        return new ProductStats
        {
            Revenue = paid.Sum(l => l.Amount),
            Units = paid.Sum(l => l.Quantity),
            Orders = paid.Select(l => l.OrderId).Distinct().Count(),
            LastSoldAt = paid.Count > 0 ? paid.Max(l => l.At) : null,
            PendingUnits = pending.Sum(l => l.Quantity),
            PendingAmount = pending.Sum(l => l.Amount),
            ReturnedUnits = returned.Sum(l => l.Quantity),
            ReturnedAmount = returned.Sum(l => l.Amount),
        };
    }

    private static DateOnly LocalDate(DateTime utc) => DateOnly.FromDateTime(VnTime.ToLocal(utc));

    // Chuỗi doanh thu theo thời gian, điền số 0 cho ngày/tháng không bán được để biểu đồ không bị "nhảy cóc".
    private static RevenueSeriesDto BuildSeries(List<SaleLine> paid, DateOnly? from, DateOnly? to, DateOnly today)
    {
        DateOnly? firstSale = paid.Count > 0 ? paid.Min(l => LocalDate(l.At)) : null;
        var start = from ?? firstSale;
        var end = to ?? today;
        if (end > today) end = today; // không vẽ ngày chưa tới

        if (start == null || start > end)
            return new RevenueSeriesDto();

        var monthly = end.DayNumber - start.Value.DayNumber + 1 > MaxDailyPoints;

        DateOnly KeyOf(DateOnly d) => monthly ? new DateOnly(d.Year, d.Month, 1) : d;

        var points = new SortedDictionary<DateOnly, RevenuePointDto>();
        for (var cursor = KeyOf(start.Value); cursor <= end; cursor = monthly ? cursor.AddMonths(1) : cursor.AddDays(1))
            points[cursor] = new RevenuePointDto { Date = cursor };

        foreach (var bucket in paid.GroupBy(l => KeyOf(LocalDate(l.At))))
        {
            if (!points.TryGetValue(bucket.Key, out var point)) continue;
            point.Revenue = bucket.Sum(l => l.Amount);
            point.UnitsSold = bucket.Sum(l => l.Quantity);
            point.OrderCount = bucket.Select(l => l.OrderId).Distinct().Count();
        }

        return new RevenueSeriesDto
        {
            Granularity = monthly ? "month" : "day",
            Points = points.Values.ToList(),
        };
    }
}
