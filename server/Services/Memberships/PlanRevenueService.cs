using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

public interface IPlanRevenueService
{
    Task<List<PlanRevenueItemDto>> GetAsync(PlanRevenueQueryParameters q);
}

// Báo cáo doanh thu theo gói tập. Tách khỏi MembershipPlanService vì đây là mô hình truy vấn
// khác hẳn (tổng hợp từ bảng Payment), không phải CRUD gói.
public class PlanRevenueService : IPlanRevenueService
{
    // Việt Nam không có giờ mùa hè nên dùng offset cố định, khỏi phụ thuộc tên múi giờ
    // (Windows và Linux gọi tên khác nhau).
    private static readonly TimeSpan VnOffset = TimeSpan.FromHours(7);

    private readonly AppDbContext _db;
    public PlanRevenueService(AppDbContext db) => _db = db;

    public async Task<List<PlanRevenueItemDto>> GetAsync(PlanRevenueQueryParameters q)
    {
        if (q.From.HasValue && q.To.HasValue && q.From > q.To)
            throw ApiException.BadRequest("Ngày bắt đầu không được sau ngày kết thúc");

        var payments = _db.Payments.AsNoTracking()
            .Where(p => p.For == PaymentFor.Membership && p.MemberMembershipId != null);

        // Mốc ngày của giao dịch: ngày thu tiền nếu đã thu, chưa thu thì ngày tạo.
        // Ngày người dùng chọn là ngày giờ VN -> đổi sang UTC để so với DB.
        if (q.From.HasValue)
        {
            var from = q.From.Value.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc) - VnOffset;
            payments = payments.Where(p => (p.PaidAt ?? p.CreatedAt) >= from);
        }
        if (q.To.HasValue)
        {
            var toExclusive = q.To.Value.AddDays(1).ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc) - VnOffset;
            payments = payments.Where(p => (p.PaidAt ?? p.CreatedAt) < toExclusive);
        }

        // Gộp theo gói ngay trong SQL (1 query), không kéo từng giao dịch về.
        var stats = await payments
            .GroupBy(p => p.MemberMembership!.MembershipPlanId)
            .Select(g => new
            {
                PlanId = g.Key,
                SoldCount = g.Count(p => p.Status == PaymentStatus.Success),
                Revenue = g.Sum(p => p.Status == PaymentStatus.Success ? p.Amount : 0m),
                LastPaidAt = g.Max(p => p.Status == PaymentStatus.Success ? p.PaidAt : (DateTime?)null),
                PendingCount = g.Count(p => p.Status == PaymentStatus.Pending),
                PendingAmount = g.Sum(p => p.Status == PaymentStatus.Pending ? p.Amount : 0m),
                RefundedCount = g.Count(p => p.Status == PaymentStatus.Refunded),
                RefundedAmount = g.Sum(p => p.Status == PaymentStatus.Refunded ? p.Amount : 0m),
            })
            .ToDictionaryAsync(x => x.PlanId);

        // Đi từ danh sách gói (không đi từ payment) để gói chưa có giao dịch vẫn hiện với số 0.
        var plans = await _db.MembershipPlans.AsNoTracking().ToListAsync();
        var totalRevenue = stats.Values.Sum(s => s.Revenue);

        return plans
            .Select(p =>
            {
                stats.TryGetValue(p.Id, out var s);
                var revenue = s?.Revenue ?? 0m;
                var sold = s?.SoldCount ?? 0;

                return new PlanRevenueItemDto
                {
                    PlanId = p.Id,
                    PlanName = p.Name,
                    CurrentPrice = p.Price,
                    DurationDays = p.DurationDays,
                    PtSessionCount = p.PtSessionCount,
                    IsActive = p.IsActive,
                    IsFeatured = p.IsFeatured,
                    SoldCount = sold,
                    Revenue = revenue,
                    AverageRevenue = sold > 0 ? Math.Round(revenue / sold, 0) : 0m,
                    RevenueShare = totalRevenue > 0 ? Math.Round((double)(revenue / totalRevenue) * 100, 1) : 0,
                    LastPaidAt = s?.LastPaidAt,
                    PendingCount = s?.PendingCount ?? 0,
                    PendingAmount = s?.PendingAmount ?? 0m,
                    RefundedCount = s?.RefundedCount ?? 0,
                    RefundedAmount = s?.RefundedAmount ?? 0m,
                };
            })
            .OrderByDescending(x => x.Revenue)
            .ThenBy(x => x.PlanName)
            .ToList();
    }
}
