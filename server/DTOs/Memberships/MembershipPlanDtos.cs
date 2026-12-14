using System.ComponentModel.DataAnnotations;

namespace IronGyms.Api.DTOs;

public class MembershipPlanResponseDto
{
    // Định danh
    public Guid Id { get; set; }

    // Thông tin gói tập
    public string Name { get; set; } = null!;
    public string? Description { get; set; }

    // Giá và thời hạn
    public decimal Price { get; set; }
    public int DurationDays { get; set; }

    // Số buổi PT kèm gói (0 = gói thường)
    public int PtSessionCount { get; set; }

    // Tính năng hiển thị trên UI
    public List<string> Features { get; set; } = new();
    public bool IsFeatured { get; set; }

    // Trạng thái
    public bool IsActive { get; set; }

    // Thời gian tạo và cập nhật
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

// Chỉ trả cho Admin. Không đưa vào MembershipPlanResponseDto vì DTO đó cũng phục vụ trang
// Bảng giá công khai, không nên lộ số hội viên.
public class AdminMembershipPlanResponseDto : MembershipPlanResponseDto
{
    // Số hội viên có gói này đang còn hạn (đếm theo người, không đếm theo lượt mua).
    public int ActiveMemberCount { get; set; }
}

public class UpdateMembershipPlanStatusRequestDto
{
    public bool IsActive { get; set; }
}

public class CreateMembershipPlanRequestDto
{
    [Required, MaxLength(100)]
    public string Name { get; set; } = null!;

    [MaxLength(1000)]
    public string? Description { get; set; }

    [Range(typeof(decimal), "0", "1000000000", ParseLimitsInInvariantCulture = true,
        ConvertValueInInvariantCulture = true, ErrorMessage = "Giá không hợp lệ")]
    public decimal Price { get; set; }

    [Range(1, 3650, ErrorMessage = "Thời hạn phải từ 1 đến 3650 ngày")]
    public int DurationDays { get; set; }

    [Range(0, 1000, ErrorMessage = "Số buổi PT phải từ 0 đến 1000")]
    public int PtSessionCount { get; set; }

    [MaxLength(12, ErrorMessage = "Tối đa 12 quyền lợi")]
    public List<string> Features { get; set; } = new();

    public bool IsFeatured { get; set; }
}

public class UpdateMembershipPlanRequestDto
{
    [Required, MaxLength(100)]
    public string Name { get; set; } = null!;

    [MaxLength(1000)]
    public string? Description { get; set; }

    [Range(typeof(decimal), "0", "1000000000", ParseLimitsInInvariantCulture = true,
        ConvertValueInInvariantCulture = true, ErrorMessage = "Giá không hợp lệ")]
    public decimal Price { get; set; }

    [Range(1, 3650, ErrorMessage = "Thời hạn phải từ 1 đến 3650 ngày")]
    public int DurationDays { get; set; }

    // Chỉ ảnh hưởng gói bán SAU này - gói member đã mua giữ nguyên snapshot cũ.
    [Range(0, 1000, ErrorMessage = "Số buổi PT phải từ 0 đến 1000")]
    public int PtSessionCount { get; set; }

    [MaxLength(12, ErrorMessage = "Tối đa 12 quyền lợi")]
    public List<string> Features { get; set; } = new();

    public bool IsFeatured { get; set; }
    public bool IsActive { get; set; }
}