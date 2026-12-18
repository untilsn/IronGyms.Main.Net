using IronGyms.Api.Models;

namespace IronGyms.Api.DTOs;

// Dữ liệu trang Tổng quan (/admin). Một request trả đủ mọi thứ để trang không phải gọi 8 endpoint.
// Phần doanh thu (Stats.Revenue*, Revenue) chỉ có khi người gọi là Admin - Staff nhận null.
public class AdminDashboardDto
{
    public DateTime GeneratedAt { get; set; }

    public AdminDashboardStatsDto Stats { get; set; } = new();
    public AdminDashboardQueueDto Queue { get; set; } = new();

    // null với Staff.
    public AdminRevenueTrendDto? Revenue { get; set; }

    public List<DashboardActivityDto> RecentActivity { get; set; } = new();
    public List<DashboardScheduleDto> TodaySchedules { get; set; } = new();
    public List<DashboardExpiringDto> ExpiringMemberships { get; set; } = new();
    public List<DashboardPlanShareDto> PlanDistribution { get; set; } = new();

    public int LowStockThreshold { get; set; }
    public int LowStockCount { get; set; }
    public List<DashboardLowStockDto> LowStockProducts { get; set; } = new();
}

public class AdminDashboardStatsDto
{
    public int ActiveMembers { get; set; }       // hội viên có gói đang chạy hôm nay (đếm theo người)
    public int ExpiringSoon { get; set; }        // trong đó còn <= 7 ngày
    public int CheckInsToday { get; set; }
    public int CheckInsYesterday { get; set; }

    // Chỉ Admin.
    public decimal? RevenueThisMonth { get; set; }
    public decimal? RevenueLastMonth { get; set; }
}

// Hàng đợi việc cần xử lý - mỗi số khớp với bộ lọc ở trang đích.
public class AdminDashboardQueueDto
{
    public int PendingCodPayments { get; set; }   // COD chờ xác nhận thu tiền
    public int PendingOrders { get; set; }        // đơn mới chờ xác nhận
    public int PtSessionsToday { get; set; }      // buổi PT hôm nay còn ở trạng thái Booked
    public int PendingMemberships { get; set; }   // gói đăng ký chưa thanh toán
}

public class AdminRevenueTrendDto
{
    public int Days { get; set; }
    public decimal Total { get; set; }
    public decimal MembershipTotal { get; set; }
    public decimal ShopTotal { get; set; }
    public List<AdminRevenuePointDto> Points { get; set; } = new();
}

public class AdminRevenuePointDto
{
    public DateOnly Date { get; set; }            // ngày giờ VN
    public decimal Membership { get; set; }
    public decimal Shop { get; set; }
}

// Type: CheckIn | Payment | Membership - client dùng để chọn biểu tượng và đường dẫn.
public class DashboardActivityDto
{
    public string Type { get; set; } = null!;
    public string Title { get; set; } = null!;
    public string Description { get; set; } = null!;
    public decimal? Amount { get; set; }
    public DateTime At { get; set; }
}

public class DashboardScheduleDto
{
    public Guid Id { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public ScheduleStatus Status { get; set; }
    public string MemberName { get; set; } = null!;
    public string? MemberAvatarUrl { get; set; }
    public string TrainerName { get; set; } = null!;
}

public class DashboardExpiringDto
{
    public Guid MembershipId { get; set; }
    public string MemberName { get; set; } = null!;
    public string? MemberAvatarUrl { get; set; }
    public string PlanName { get; set; } = null!;
    public DateOnly EndDate { get; set; }
    public int DaysLeft { get; set; }
}

public class DashboardPlanShareDto
{
    public Guid PlanId { get; set; }
    public string PlanName { get; set; } = null!;
    public int ActiveCount { get; set; }
}

public class DashboardLowStockDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = null!;
    public string? ImageUrl { get; set; }
    public string CategoryName { get; set; } = null!;
    public int StockQuantity { get; set; }
}
