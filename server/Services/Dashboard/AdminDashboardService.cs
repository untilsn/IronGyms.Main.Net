using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

public interface IAdminDashboardService
{
    // includeRevenue = false (Staff): bỏ hẳn các số doanh thu khỏi response, không chỉ ẩn ở giao diện.
    Task<AdminDashboardDto> GetAsync(bool includeRevenue);
}

// Số liệu trang Tổng quan quản trị. Mọi trạng thái gói dùng cùng định nghĩa với trang Đăng ký gói
// (Status = Active + StartDate <= hôm nay <= EndDate, xem MembershipPhase) nên hai trang không lệch số.
// Các truy vấn chạy tuần tự vì DbContext không an toàn khi dùng song song.
public class AdminDashboardService : IAdminDashboardService
{
    private const int ExpiringSoonDays = 7;
    private const int RevenueDays = 30;
    private const int LowStockThreshold = 5;
    private const int ListSize = 6;
    private const int ActivitySize = 8;

    private readonly AppDbContext _db;
    private readonly TimeProvider _time;

    public AdminDashboardService(AppDbContext db, TimeProvider time)
    {
        _db = db;
        _time = time;
    }

    public async Task<AdminDashboardDto> GetAsync(bool includeRevenue)
    {
        var nowUtc = _time.GetUtcNow().UtcDateTime;
        var today = DateOnly.FromDateTime(VnTime.ToLocal(nowUtc));

        var dto = new AdminDashboardDto
        {
            GeneratedAt = nowUtc,
            LowStockThreshold = LowStockThreshold,
        };

        await FillStatsAsync(dto, today, includeRevenue);
        await FillQueueAsync(dto, today);
        if (includeRevenue) dto.Revenue = await BuildRevenueTrendAsync(today);

        dto.TodaySchedules = await GetTodaySchedulesAsync(today);
        dto.ExpiringMemberships = await GetExpiringAsync(today);
        dto.PlanDistribution = await GetPlanDistributionAsync(today);
        await FillLowStockAsync(dto);
        dto.RecentActivity = await GetRecentActivityAsync();

        return dto;
    }

    // ---------- Chỉ số ----------

    private IQueryable<MemberMembership> RunningMemberships(DateOnly today) =>
        _db.MemberMemberships.AsNoTracking()
            .Where(m => m.Status == MembershipStatus.Active && m.StartDate <= today && m.EndDate >= today);

    // Doanh thu = giao dịch Success; đơn hàng đã huỷ không tính (cùng quy ước với báo cáo doanh thu sản phẩm).
    private IQueryable<Payment> RevenuePayments() =>
        _db.Payments.AsNoTracking()
            .Where(p => p.Status == PaymentStatus.Success
                        && (p.For == PaymentFor.Membership
                            || (p.Order != null && p.Order.Status != OrderStatus.Cancelled)));

    private async Task FillStatsAsync(AdminDashboardDto dto, DateOnly today, bool includeRevenue)
    {
        var running = RunningMemberships(today);
        var soon = today.AddDays(ExpiringSoonDays);

        dto.Stats.ActiveMembers = await running.Select(m => m.MemberId).Distinct().CountAsync();
        dto.Stats.ExpiringSoon = await running.Where(m => m.EndDate <= soon)
            .Select(m => m.MemberId).Distinct().CountAsync();

        var todayStart = VnTime.ToUtc(today, TimeOnly.MinValue);
        var tomorrowStart = VnTime.ToUtc(today.AddDays(1), TimeOnly.MinValue);
        var yesterdayStart = VnTime.ToUtc(today.AddDays(-1), TimeOnly.MinValue);

        dto.Stats.CheckInsToday = await _db.CheckIns.AsNoTracking()
            .CountAsync(c => c.CheckedInAt >= todayStart && c.CheckedInAt < tomorrowStart);
        dto.Stats.CheckInsYesterday = await _db.CheckIns.AsNoTracking()
            .CountAsync(c => c.CheckedInAt >= yesterdayStart && c.CheckedInAt < todayStart);

        if (!includeRevenue) return;

        var thisMonth = new DateOnly(today.Year, today.Month, 1);
        var lastMonth = thisMonth.AddMonths(-1);
        var thisMonthStart = VnTime.ToUtc(thisMonth, TimeOnly.MinValue);
        var nextMonthStart = VnTime.ToUtc(thisMonth.AddMonths(1), TimeOnly.MinValue);
        var lastMonthStart = VnTime.ToUtc(lastMonth, TimeOnly.MinValue);

        // Mốc ngày: ngày thu tiền nếu có, không thì ngày tạo - giống PlanRevenueService.
        dto.Stats.RevenueThisMonth = await RevenuePayments()
            .Where(p => (p.PaidAt ?? p.CreatedAt) >= thisMonthStart && (p.PaidAt ?? p.CreatedAt) < nextMonthStart)
            .SumAsync(p => p.Amount);
        dto.Stats.RevenueLastMonth = await RevenuePayments()
            .Where(p => (p.PaidAt ?? p.CreatedAt) >= lastMonthStart && (p.PaidAt ?? p.CreatedAt) < thisMonthStart)
            .SumAsync(p => p.Amount);
    }

    private async Task FillQueueAsync(AdminDashboardDto dto, DateOnly today)
    {
        var todayStart = VnTime.ToUtc(today, TimeOnly.MinValue);
        var tomorrowStart = VnTime.ToUtc(today.AddDays(1), TimeOnly.MinValue);

        dto.Queue.PendingCodPayments = await _db.Payments.AsNoTracking()
            .CountAsync(p => p.Status == PaymentStatus.Pending && p.Method == PaymentMethod.Cod);
        dto.Queue.PendingOrders = await _db.Orders.AsNoTracking()
            .CountAsync(o => o.Status == OrderStatus.Pending);
        dto.Queue.PtSessionsToday = await _db.TrainingSchedules.AsNoTracking()
            .CountAsync(s => s.Status == ScheduleStatus.Booked
                             && s.StartTime >= todayStart && s.StartTime < tomorrowStart);
        dto.Queue.PendingMemberships = await _db.MemberMemberships.AsNoTracking()
            .CountAsync(m => m.Status == MembershipStatus.PendingPayment);
    }

    // ---------- Biểu đồ doanh thu 30 ngày ----------

    private async Task<AdminRevenueTrendDto> BuildRevenueTrendAsync(DateOnly today)
    {
        var firstDay = today.AddDays(-(RevenueDays - 1));
        var fromUtc = VnTime.ToUtc(firstDay, TimeOnly.MinValue);
        var toUtc = VnTime.ToUtc(today.AddDays(1), TimeOnly.MinValue);

        // Kéo từng giao dịch trong 30 ngày rồi gộp theo ngày VN trong bộ nhớ: số dòng nhỏ, và tránh
        // phải dịch phép đổi múi giờ sang SQL.
        var rows = await RevenuePayments()
            .Where(p => (p.PaidAt ?? p.CreatedAt) >= fromUtc && (p.PaidAt ?? p.CreatedAt) < toUtc)
            .Select(p => new { p.For, p.Amount, At = p.PaidAt ?? p.CreatedAt })
            .ToListAsync();

        var byDay = rows
            .GroupBy(r => DateOnly.FromDateTime(VnTime.ToLocal(r.At)))
            .ToDictionary(g => g.Key);

        var points = Enumerable.Range(0, RevenueDays)
            .Select(i =>
            {
                var date = firstDay.AddDays(i);
                byDay.TryGetValue(date, out var g);
                return new AdminRevenuePointDto
                {
                    Date = date,
                    Membership = g?.Where(r => r.For == PaymentFor.Membership).Sum(r => r.Amount) ?? 0m,
                    Shop = g?.Where(r => r.For == PaymentFor.Order).Sum(r => r.Amount) ?? 0m,
                };
            })
            .ToList();

        return new AdminRevenueTrendDto
        {
            Days = RevenueDays,
            MembershipTotal = points.Sum(p => p.Membership),
            ShopTotal = points.Sum(p => p.Shop),
            Total = points.Sum(p => p.Membership + p.Shop),
            Points = points,
        };
    }

    // ---------- Danh sách ----------

    private async Task<List<DashboardScheduleDto>> GetTodaySchedulesAsync(DateOnly today)
    {
        var todayStart = VnTime.ToUtc(today, TimeOnly.MinValue);
        var tomorrowStart = VnTime.ToUtc(today.AddDays(1), TimeOnly.MinValue);

        // Buổi đã huỷ (nhả slot) không còn là việc của hôm nay nên bỏ khỏi danh sách.
        return await _db.TrainingSchedules.AsNoTracking()
            .Where(s => s.StartTime >= todayStart && s.StartTime < tomorrowStart
                        && s.Status != ScheduleStatus.Cancelled && s.Status != ScheduleStatus.LateCancelled)
            .OrderBy(s => s.StartTime).ThenBy(s => s.Id)
            .Take(ListSize)
            .Select(s => new DashboardScheduleDto
            {
                Id = s.Id,
                StartTime = s.StartTime,
                EndTime = s.EndTime,
                Status = s.Status,
                MemberName = s.Member.Profile.FullName,
                MemberAvatarUrl = s.Member.Profile.AvatarUrl,
                TrainerName = s.Trainer.Profile.FullName,
            })
            .ToListAsync();
    }

    private async Task<List<DashboardExpiringDto>> GetExpiringAsync(DateOnly today)
    {
        var soon = today.AddDays(ExpiringSoonDays);

        var rows = await RunningMemberships(today)
            .Where(m => m.EndDate <= soon)
            .OrderBy(m => m.EndDate).ThenBy(m => m.Id)
            .Take(ListSize)
            .Select(m => new
            {
                m.Id,
                MemberName = m.Member.Profile.FullName,
                MemberAvatarUrl = m.Member.Profile.AvatarUrl,
                PlanName = m.MembershipPlan.Name,
                m.EndDate,
            })
            .ToListAsync();

        return rows.Select(r => new DashboardExpiringDto
        {
            MembershipId = r.Id,
            MemberName = r.MemberName,
            MemberAvatarUrl = r.MemberAvatarUrl,
            PlanName = r.PlanName,
            EndDate = r.EndDate,
            DaysLeft = Math.Max(0, r.EndDate.DayNumber - today.DayNumber),
        }).ToList();
    }

    private async Task<List<DashboardPlanShareDto>> GetPlanDistributionAsync(DateOnly today)
    {
        // Đếm theo lượt đăng ký đang chạy (không theo người) - đủ để thấy gói nào đang được dùng nhiều.
        var rows = await RunningMemberships(today)
            .GroupBy(m => new { m.MembershipPlanId, m.MembershipPlan.Name })
            .Select(g => new { g.Key.MembershipPlanId, g.Key.Name, Count = g.Count() })
            .ToListAsync();

        return rows
            .OrderByDescending(r => r.Count).ThenBy(r => r.Name)
            .Select(r => new DashboardPlanShareDto
            {
                PlanId = r.MembershipPlanId,
                PlanName = r.Name,
                ActiveCount = r.Count,
            })
            .ToList();
    }

    private async Task FillLowStockAsync(AdminDashboardDto dto)
    {
        var query = _db.Products.AsNoTracking()
            .Where(p => p.IsActive && p.StockQuantity <= LowStockThreshold);

        dto.LowStockCount = await query.CountAsync();
        dto.LowStockProducts = await query
            .OrderBy(p => p.StockQuantity).ThenBy(p => p.Name)
            .Take(ListSize)
            .Select(p => new DashboardLowStockDto
            {
                Id = p.Id,
                Name = p.Name,
                ImageUrl = p.ImageUrl,
                CategoryName = p.Category.Name,
                StockQuantity = p.StockQuantity,
            })
            .ToListAsync();
    }

    // ---------- Hoạt động gần đây ----------

    // Gộp 3 nguồn (check-in, thanh toán thành công, đăng ký gói mới), mỗi nguồn lấy ActivitySize dòng mới nhất
    // rồi trộn theo thời gian - đủ để dòng thời gian đúng mà không phải tạo bảng log riêng.
    private async Task<List<DashboardActivityDto>> GetRecentActivityAsync()
    {
        var checkIns = await _db.CheckIns.AsNoTracking()
            .OrderByDescending(c => c.CheckedInAt).Take(ActivitySize)
            .Select(c => new { c.CheckedInAt, c.Method, Name = c.Member.Profile.FullName })
            .ToListAsync();

        var payments = await _db.Payments.AsNoTracking()
            .Where(p => p.Status == PaymentStatus.Success)
            .OrderByDescending(p => p.PaidAt ?? p.CreatedAt).Take(ActivitySize)
            .Select(p => new
            {
                At = p.PaidAt ?? p.CreatedAt,
                p.Amount,
                p.For,
                MemberName = p.MemberMembership != null
                    ? p.MemberMembership.Member.Profile.FullName
                    : p.Order!.Member.Profile.FullName,
                PlanName = p.MemberMembership != null ? p.MemberMembership.MembershipPlan.Name : null,
                OrderCode = p.Order != null ? p.Order.OrderCode : null,
            })
            .ToListAsync();

        var memberships = await _db.MemberMemberships.AsNoTracking()
            .OrderByDescending(m => m.CreatedAt).Take(ActivitySize)
            .Select(m => new
            {
                m.CreatedAt,
                m.Status,
                Name = m.Member.Profile.FullName,
                PlanName = m.MembershipPlan.Name,
            })
            .ToListAsync();

        var items = new List<DashboardActivityDto>();

        items.AddRange(checkIns.Select(c => new DashboardActivityDto
        {
            Type = "CheckIn",
            Title = c.Name,
            Description = c.Method == CheckInMethod.QrCode ? "Check-in bằng mã QR" : "Check-in tại quầy",
            At = c.CheckedInAt,
        }));

        items.AddRange(payments.Select(p => new DashboardActivityDto
        {
            Type = "Payment",
            Title = p.MemberName,
            Description = p.For == PaymentFor.Membership
                ? $"Thanh toán gói {p.PlanName}"
                : $"Thanh toán đơn {p.OrderCode}",
            Amount = p.Amount,
            At = p.At,
        }));

        items.AddRange(memberships.Select(m => new DashboardActivityDto
        {
            Type = "Membership",
            Title = m.Name,
            Description = m.Status == MembershipStatus.PendingPayment
                ? $"Đăng ký gói {m.PlanName} (chờ thanh toán)"
                : $"Đăng ký gói {m.PlanName}",
            At = m.CreatedAt,
        }));

        return items.OrderByDescending(i => i.At).Take(ActivitySize).ToList();
    }
}
