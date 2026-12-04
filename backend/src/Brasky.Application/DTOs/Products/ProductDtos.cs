using System.ComponentModel.DataAnnotations;

namespace Brasky.Application.DTOs.Products;

public sealed class ProductDto
{
    public int Id { get; set; }
    public string Codigo { get; set; } = string.Empty;
    public string CodigoComer { get; set; } = string.Empty;
    public string Producto { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
    public string? FichaTecnica { get; set; }
    public string? ImagenPrincipal { get; set; }
    public string? Imagen2 { get; set; }
    public string? Imagen3 { get; set; }
    public string? Imagen4 { get; set; }
    public bool IsActive { get; set; }
    public bool IsFeatured { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public int CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public int MarcaId { get; set; }
    public string MarcaNombre { get; set; } = string.Empty;
}

public sealed class CreateProductRequest
{
    [Required(ErrorMessage = "El código es obligatorio.")]
    [MaxLength(60)]
    public string Codigo { get; set; } = string.Empty;

    [Required(ErrorMessage = "El código comercial es obligatorio.")]
    [MaxLength(60)]
    public string CodigoComer { get; set; } = string.Empty;

    [Required(ErrorMessage = "El nombre del producto es obligatorio.")]
    [MaxLength(220)]
    public string Producto { get; set; } = string.Empty;

    [MaxLength(5000)]
    public string? Descripcion { get; set; }

    public string? FichaTecnica { get; set; }
    [MaxLength(2000)]
    public string? ImagenPrincipal { get; set; }

    [MaxLength(2000)]
    public string? Imagen2 { get; set; }

    [MaxLength(2000)]
    public string? Imagen3 { get; set; }

    [MaxLength(2000)]
    public string? Imagen4 { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Selecciona una marca válida.")]
    public int MarcaId { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Selecciona una categoría válida.")]
    public int CategoryId { get; set; }
}

public sealed class UpdateProductRequest
{
    [Required(ErrorMessage = "El código es obligatorio.")]
    [MaxLength(60)]
    public string Codigo { get; set; } = string.Empty;

    [Required(ErrorMessage = "El código comercial es obligatorio.")]
    [MaxLength(60)]
    public string CodigoComer { get; set; } = string.Empty;

    [Required(ErrorMessage = "El nombre del producto es obligatorio.")]
    [MaxLength(220)]
    public string Producto { get; set; } = string.Empty;

    [MaxLength(5000)]
    public string? Descripcion { get; set; }

    public string? FichaTecnica { get; set; }
    [MaxLength(2000)]
    public string? ImagenPrincipal { get; set; }

    [MaxLength(2000)]
    public string? Imagen2 { get; set; }

    [MaxLength(2000)]
    public string? Imagen3 { get; set; }

    [MaxLength(2000)]
    public string? Imagen4 { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Selecciona una marca válida.")]
    public int MarcaId { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Selecciona una categoría válida.")]
    public int CategoryId { get; set; }

    public bool? IsActive { get; set; }
    public bool? IsFeatured { get; set; }
}

public sealed class ProductQuery
{
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 12;
    public string? Search { get; set; }
    public int? CategoryId { get; set; }
    public IReadOnlyCollection<int> BrandIds { get; set; } = Array.Empty<int>();
    public bool OnlyWithImages { get; set; } = true;
    public bool OnlyActive { get; set; } = true;
    public bool OnlyFeatured { get; set; }
}

public sealed class UpdateProductStatusRequest
{
    public bool IsActive { get; set; }
}

public sealed class UpdateProductFeaturedRequest
{
    public bool IsFeatured { get; set; }
}

public sealed class GeneratedCodesDto
{
    public string Codigo { get; set; } = string.Empty;
    public string CodigoComer { get; set; } = string.Empty;
}

public sealed class BulkImportProductRow
{
    public string? Codigo { get; set; }
    public string? CodigoComer { get; set; }
    public string? Producto { get; set; }
    public string? MarcaNombre { get; set; }
    public string? CategoriaNombre { get; set; }
    public string? Descripcion { get; set; }
    public string? FichaTecnica { get; set; }
    public string? ImagenPrincipal { get; set; }
    public string? Imagen2 { get; set; }
    public string? Imagen3 { get; set; }
    public string? Imagen4 { get; set; }
    public bool? IsActive { get; set; }
    public bool? IsFeatured { get; set; }
}

public sealed class BulkImportRequest
{
    public IReadOnlyList<BulkImportProductRow> Products { get; set; } = Array.Empty<BulkImportProductRow>();
    public bool AutoCreateEntities { get; set; } = true;
    public bool SyncCatalog { get; set; }
}

public sealed class BulkImportResult
{
    public int Imported { get; set; }
    public int Updated { get; set; }
    public int Failed { get; set; }
    public int Skipped { get; set; }
    public int Duplicates { get; set; }
    public int MarcasCreated { get; set; }
    public int CategoriasCreated { get; set; }
    public int Removed { get; set; }
    public int MarcasRemoved { get; set; }
    public int CategoriasRemoved { get; set; }
    public List<string> Errors { get; set; } = new();
}
