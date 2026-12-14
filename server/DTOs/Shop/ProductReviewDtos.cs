using System.ComponentModel.DataAnnotations;

namespace IronGyms.Api.DTOs;

public class ProductReviewResponseDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string UserFullName { get; set; } = null!;
    public int Rating { get; set; }
    public string? Comment { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateProductReviewRequestDto
{
    [Range(1, 5, ErrorMessage = "Đánh giá phải từ 1 đến 5 sao")]
    public int Rating { get; set; }

    [MaxLength(1000)]
    public string? Comment { get; set; }
}