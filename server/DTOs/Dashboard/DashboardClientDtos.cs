using IronGyms.Api.Models;

namespace IronGyms.Api.DTOs;

public class ActiveMembershipSummaryDto
{
    public Guid Id { get; set; }
    public string PlanName { get; set; } = null!;
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public int DaysLeft { get; set; }
}

public class RecentCheckInDto
{
    public Guid Id { get; set; }
    public DateTime CheckedInAt { get; set; }
    public CheckInMethod Method { get; set; }
}

public class RecentOrderDto
{
    public Guid Id { get; set; }
    public string OrderCode { get; set; } = null!;
    public OrderStatus Status { get; set; }
    public decimal TotalAmount { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class MemberDashboardSummaryDto
{
    public ActiveMembershipSummaryDto? ActiveMembership { get; set; }
    public int TotalCheckIns { get; set; }
    public List<RecentCheckInDto> RecentCheckIns { get; set; } = new();
    public List<RecentOrderDto> RecentOrders { get; set; } = new();
}