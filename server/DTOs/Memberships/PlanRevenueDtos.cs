namespace IronGyms.Api.DTOs;

public class PlanRevenueQueryParameters
{
    // Khoảng ngày theo giờ Việt Nam, gồm cả ngày From và ngày To. Bỏ trống = toàn thời gian.
    public DateOnly? From { get; set; }
    public DateOnly? To { get; set; }
}

// Một dòng = một gói tập (kể cả gói chưa bán được lượt nào hoặc đã ngừng bán).
public class PlanRevenueItemDto
{
    public Guid PlanId { get; set; }
    public string PlanName { get; set; } = null!;

    // Giá HIỆN TẠI của gói. Doanh thu không tính từ đây mà cộng từ số tiền thực thu (Payment.Amount),
    // nên admin đổi giá sau này không làm sai doanh thu cũ.
    public decimal CurrentPrice { get; set; }
    public int DurationDays { get; set; }
    public int PtSessionCount { get; set; }
    public bool IsActive { get; set; }
    public bool IsFeatured { get; set; }

    // Chỉ tính giao dịch Success.
    public int SoldCount { get; set; }
    public decimal Revenue { get; set; }
    public decimal AverageRevenue { get; set; }   // Revenue / SoldCount
    public double RevenueShare { get; set; }      // % trên tổng doanh thu gói tập trong kỳ (0-100)
    public DateTime? LastPaidAt { get; set; }

    // Chưa thu (COD chờ xác nhận, PayPal chưa capture) - chưa phải doanh thu.
    public int PendingCount { get; set; }
    public decimal PendingAmount { get; set; }

    public int RefundedCount { get; set; }
    public decimal RefundedAmount { get; set; }
}
