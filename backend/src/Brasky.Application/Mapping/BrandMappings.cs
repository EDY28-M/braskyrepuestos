using Brasky.Application.DTOs.Brands;
using Brasky.Domain.Entities;

namespace Brasky.Application.Mapping;

public static class BrandMappings
{
    public static BrandDto ToDto(this Brand brand, int productCount = 0) => new()
    {
        Id = brand.Id,
        Nombre = brand.Nombre,
        IsActive = brand.IsActive,
        CreatedAt = brand.CreatedAt,
        UpdatedAt = brand.UpdatedAt,
        ProductCount = productCount
    };
}
