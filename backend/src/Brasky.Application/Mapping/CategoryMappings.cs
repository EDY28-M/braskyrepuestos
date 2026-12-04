using Brasky.Application.DTOs.Categories;
using Brasky.Domain.Entities;

namespace Brasky.Application.Mapping;

public static class CategoryMappings
{
    public static CategoryDto ToDto(this Category category, int productCount = 0) => new()
    {
        Id = category.Id,
        Name = category.Name,
        Description = category.Description,
        ImageUrl = category.ImageUrl,
        OverlayImageUrl = category.OverlayImageUrl,
        IsActive = category.IsActive,
        DisplayOrder = category.DisplayOrder,
        CreatedAt = category.CreatedAt,
        UpdatedAt = category.UpdatedAt,
        ProductCount = productCount
    };
}
