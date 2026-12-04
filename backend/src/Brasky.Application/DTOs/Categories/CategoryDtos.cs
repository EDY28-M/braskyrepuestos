using System.ComponentModel.DataAnnotations;

namespace Brasky.Application.DTOs.Categories;

public sealed class CategoryDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public string? OverlayImageUrl { get; set; }
    public bool IsActive { get; set; }
    public int DisplayOrder { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public int ProductCount { get; set; }
}

public sealed class SaveCategoryRequest
{
    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [MinLength(3, ErrorMessage = "El nombre debe tener al menos 3 caracteres.")]
    [MaxLength(120)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Description { get; set; }

    [MaxLength(2000)]
    public string? ImageUrl { get; set; }

    public bool? IsActive { get; set; }
}

public sealed class ReorderCategoriesRequest
{
    [Required]
    public List<int> CategoryIds { get; set; } = [];

    public int? ActivateCategoryId { get; set; }
}
