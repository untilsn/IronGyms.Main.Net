using System.ComponentModel.DataAnnotations;
using IronGyms.Api.Models;

namespace IronGyms.Api.DTOs;

public class AdminMemberListItemDto
{
    public Guid Id { get; set; }                       // = Profile.Id = MemberDetail.ProfileId
    public string FullName { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string? PhoneNumber { get; set; }
    public string? AvatarUrl { get; set; }
    public bool IsActive { get; set; }
    public string MembershipStatus { get; set; } = "None";   // Active | Expired | None
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class AdminMemberMembershipDto
{
    public Guid Id { get; set; }

    public string PlanName { get; set; } = null!;
    public decimal Price { get; set; }                 // giá lúc mua
    public int PtSessionsTotal { get; set; }

    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string Status { get; set; } = null!;
}

public class AdminMemberStatsDto
{
    public int MembershipCount { get; set; }
    public int PtSessionsCompleted { get; set; }
    public int CheckInCount { get; set; }
    public int OrderCount { get; set; }
    public decimal TotalSpent { get; set; }
}

public class AdminMemberDetailDto : AdminMemberListItemDto
{
    public Gender? Gender { get; set; }
    public DateOnly? DateOfBirth { get; set; }
    public string? AddressLine { get; set; }
    public string? Ward { get; set; }
    public string? Province { get; set; }

    public string? CurrentPlanName { get; set; }
    public DateOnly? CurrentPlanEndDate { get; set; }

    public AdminMemberStatsDto Stats { get; set; } = new();
    public List<AdminMemberMembershipDto> Memberships { get; set; } = new();
    public List<PaymentResponseDto> RecentPayments { get; set; } = new();
}

public class AdminMemberQueryParameters
{
    public string? Search { get; set; }
    public string? AccountStatus { get; set; }      // active | locked
    public string? MembershipStatus { get; set; }   // active | expired | none
    public DateOnly? From { get; set; }
    public DateOnly? To { get; set; }
    public string? Sort { get; set; }
    public string? Dir { get; set; }

    private int _page = 1;
    public int Page { get => _page; set => _page = value < 1 ? 1 : value; }

    private int _pageSize = 10;
    public int PageSize { get => _pageSize; set => _pageSize = value is < 1 or > 100 ? 10 : value; }
}

public class CreateAdminMemberRequestDto
{
    [Required, MaxLength(100)] public string FullName { get; set; } = null!;
    [Required, EmailAddress] public string Email { get; set; } = null!;
    [Required, RegularExpression(@"^(0|\+84)\d{9}$")] public string PhoneNumber { get; set; } = null!;
    [Required, MinLength(8)] public string Password { get; set; } = null!;
}

public class UpdateAdminMemberRequestDto
{
    [Required, MaxLength(100)]
    public string FullName { get; set; } = null!;

    // Không [Required]: hội viên có thể chưa có số điện thoại. Chỉ kiểm tra định dạng khi có giá trị.
    [RegularExpression(@"^(0|\+84)\d{9}$", ErrorMessage = "Số điện thoại không hợp lệ")]
    public string? PhoneNumber { get; set; }

    public Gender? Gender { get; set; }
    public DateOnly? DateOfBirth { get; set; }

    // Địa chỉ 2 cấp: số nhà + phường/xã + tỉnh/thành phố.
    [MaxLength(255)] public string? AddressLine { get; set; }
    [MaxLength(100)] public string? Ward { get; set; }
    [MaxLength(100)] public string? Province { get; set; }
}

public class UpdateMemberStatusRequestDto
{
    public bool IsActive { get; set; }
}