using Brasky.Application.DTOs.Products;
using Brasky.Domain.Entities;

namespace Brasky.Application.Mapping;

public static class ProductMappings
{
    public static ProductDto ToDto(this Product product) => new()
    {
        Id = product.Id,
        Codigo = product.Codigo,
        CodigoComer = product.CodigoComer,
        Producto = product.Producto,
        Descripcion = product.Descripcion,
        FichaTecnica = product.FichaTecnica,
        ImagenPrincipal = product.ImagenPrincipal,
        Imagen2 = product.Imagen2,
        Imagen3 = product.Imagen3,
        Imagen4 = product.Imagen4,
        IsActive = product.IsActive,
        IsFeatured = product.IsFeatured,
        CreatedAt = product.CreatedAt,
        UpdatedAt = product.UpdatedAt,
        CategoryId = product.CategoryId,
        CategoryName = product.Category?.Name ?? string.Empty,
        MarcaId = product.MarcaId,
        MarcaNombre = product.Marca?.Nombre ?? string.Empty
    };
}
