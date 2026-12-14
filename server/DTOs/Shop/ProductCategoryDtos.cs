using System.ComponentModel.DataAnnotations;

namespace IronGyms.Api.DTOs;

public class ProductCategoryResponseDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = null!;
    public bool IsActive { get; set; }
    public int ProductCount { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateProductCategoryRequestDto
{
    [Required, MaxLength(100)]
    public string Name { get; set; } = null!;
}

public class UpdateProductCategoryRequestDto
{
    [Required, MaxLength(100)]
    public string Name { get; set; } = null!;

    public bool IsActive { get; set; }
}