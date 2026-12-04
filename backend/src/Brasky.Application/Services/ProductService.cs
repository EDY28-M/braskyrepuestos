using System.Globalization;
using System.Text;
using Brasky.Application.Abstractions.Import;
using Brasky.Application.Abstractions.Persistence;
using Brasky.Application.Common;
using Brasky.Application.Common.Exceptions;
using Brasky.Application.DTOs.Products;
using Brasky.Application.Mapping;
using Brasky.Domain.Entities;

namespace Brasky.Application.Services;

public sealed class ProductService
{
    private static readonly HashSet<string> VoidLabels = new(StringComparer.Ordinal)
    {
        "anulado", "anular", "n/a", "na", "sin categoria", "sin marca",
        "vacio", "vacia", "ninguno", "ninguna", "-", ".", "x", "xx", "xxx", "eliminar", "eliminado", "no activo"
    };

    private readonly IProductRepository _products;
    private readonly ICategoryRepository _categories;
    private readonly IBrandRepository _brands;
    private readonly IProductImportParser _importParser;
    private readonly IUnitOfWork _unitOfWork;

    public ProductService(
        IProductRepository products,
        ICategoryRepository categories,
        IBrandRepository brands,
        IProductImportParser importParser,
        IUnitOfWork unitOfWork)
    {
        _products = products;
        _categories = categories;
        _brands = brands;
        _importParser = importParser;
        _unitOfWork = unitOfWork;
    }

    public async Task<IReadOnlyList<ProductDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var products = await _products.GetAllAsync(cancellationToken);
        return products.Select(product => product.ToDto()).ToList();
    }

    public async Task<ProductDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var product = await _products.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Producto no encontrado.");
        return product.ToDto();
    }

    public async Task<PagedResult<ProductDto>> GetPagedAsync(ProductQuery query, CancellationToken cancellationToken = default)
    {
        NormalizeQuery(query);
        var (items, total) = await _products.GetPagedAsync(query, cancellationToken);
        return PagedResult<ProductDto>.Create(
            items.Select(product => product.ToDto()).ToList(),
            query.Page,
            query.PageSize,
            total);
    }

    public async Task<IReadOnlyList<ProductDto>> GetRecentAsync(int limit, CancellationToken cancellationToken = default)
    {
        limit = Math.Clamp(limit, 1, 100);
        var products = await _products.GetRecentAsync(limit, cancellationToken);
        return products.Select(product => product.ToDto()).ToList();
    }

    public async Task<ProductDto> GetPublicByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var product = await _products.GetByIdAsync(id, cancellationToken);
        if (product is null || !product.IsActive || !HasImage(product))
        {
            throw new NotFoundException("Producto no disponible.");
        }

        return product.ToDto();
    }

    public async Task<ProductDto> CreateAsync(CreateProductRequest request, CancellationToken cancellationToken = default)
    {
        var codigo = request.Codigo.Trim().ToUpperInvariant();
        var codigoComer = request.CodigoComer.Trim().ToUpperInvariant();

        await EnsureCodesAvailableAsync(codigo, codigoComer, null, cancellationToken);
        var (category, brand) = await GetReferencesAsync(request.CategoryId, request.MarcaId, cancellationToken);

        var product = new Product
        {
            Codigo = codigo,
            CodigoComer = codigoComer,
            Producto = request.Producto.Trim(),
            Descripcion = Clean(request.Descripcion),
            FichaTecnica = Clean(request.FichaTecnica),
            ImagenPrincipal = SanitizeImageUrl(request.ImagenPrincipal),
            Imagen2 = SanitizeImageUrl(request.Imagen2),
            Imagen3 = SanitizeImageUrl(request.Imagen3),
            Imagen4 = SanitizeImageUrl(request.Imagen4),
            Category = category,
            Marca = brand,
            IsActive = true,
            IsFeatured = false,
            CreatedAt = DateTime.UtcNow
        };

        await _products.AddAsync(product, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return product.ToDto();
    }

    public async Task<ProductDto> UpdateAsync(int id, UpdateProductRequest request, CancellationToken cancellationToken = default)
    {
        var product = await _products.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Producto no encontrado.");

        var codigo = request.Codigo.Trim().ToUpperInvariant();
        var codigoComer = request.CodigoComer.Trim().ToUpperInvariant();

        await EnsureCodesAvailableAsync(codigo, codigoComer, id, cancellationToken);
        var (category, brand) = await GetReferencesAsync(request.CategoryId, request.MarcaId, cancellationToken);

        product.Codigo = codigo;
        product.CodigoComer = codigoComer;
        product.Producto = request.Producto.Trim();
        product.Descripcion = Clean(request.Descripcion);
        product.FichaTecnica = Clean(request.FichaTecnica);
        product.ImagenPrincipal = SanitizeImageUrl(request.ImagenPrincipal);
        product.Imagen2 = SanitizeImageUrl(request.Imagen2);
        product.Imagen3 = SanitizeImageUrl(request.Imagen3);
        product.Imagen4 = SanitizeImageUrl(request.Imagen4);
        product.Category = category;
        product.Marca = brand;
        if (request.IsActive.HasValue)
        {
            product.IsActive = request.IsActive.Value;
        }
        if (request.IsFeatured.HasValue)
        {
            product.IsFeatured = request.IsFeatured.Value;
        }
        product.UpdatedAt = DateTime.UtcNow;

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return product.ToDto();
    }

    public async Task<ProductDto> UpdateStatusAsync(int id, bool isActive, CancellationToken cancellationToken = default)
    {
        var product = await _products.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Producto no encontrado.");

        product.IsActive = isActive;
        product.UpdatedAt = DateTime.UtcNow;
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return product.ToDto();
    }

    public async Task<ProductDto> UpdateFeaturedAsync(int id, bool isFeatured, CancellationToken cancellationToken = default)
    {
        var product = await _products.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Producto no encontrado.");

        product.IsFeatured = isFeatured;
        product.UpdatedAt = DateTime.UtcNow;
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return product.ToDto();
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var product = await _products.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Producto no encontrado.");

        _products.Remove(product);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAllAsync(CancellationToken cancellationToken = default)
    {
        await _products.DeleteAllAsync(cancellationToken);
    }

    public async Task<GeneratedCodesDto> GenerateCodesAsync(CancellationToken cancellationToken = default)
    {
        var codes = await _products.GetCodesAsync(cancellationToken);
        var next = codes
            .Where(code => code.StartsWith("BK-", StringComparison.OrdinalIgnoreCase))
            .Select(ExtractNumericSuffix)
            .DefaultIfEmpty(0)
            .Max() + 1;
        var nextComercial = codes
            .Where(code => code.StartsWith("RP-", StringComparison.OrdinalIgnoreCase))
            .Select(ExtractNumericSuffix)
            .DefaultIfEmpty(0)
            .Max() + 1;

        if (nextComercial <= 1000)
        {
            nextComercial = 1001;
        }

        return new GeneratedCodesDto
        {
            Codigo = $"BK-{next:00000}",
            CodigoComer = $"RP-{nextComercial}"
        };
    }

    public async Task<bool> IsCodigoAvailableAsync(string codigo, CancellationToken cancellationToken = default) =>
        !await _products.CodigoExistsAsync(codigo.Trim(), null, cancellationToken);

    public async Task<bool> IsCodigoComerAvailableAsync(string codigoComer, CancellationToken cancellationToken = default) =>
        !await _products.CodigoComerExistsAsync(codigoComer.Trim(), null, cancellationToken);

    public async Task<BulkImportResult> BulkImportAsync(BulkImportRequest request, CancellationToken cancellationToken = default)
    {
        if (request.Products.Count == 0)
        {
            throw new ValidationException("No se recibieron productos para importar.");
        }

        if (request.Products.Count > 10_000)
        {
            throw new ValidationException("El archivo supera el máximo de 10 000 filas por importación.");
        }

        var rows = request.Products
            .Select((product, index) => (RowNumber: index + 1, Product: product))
            .ToList();

        return await ImportRowsAsync(rows, request.AutoCreateEntities, request.SyncCatalog, cancellationToken);
    }

    public async Task<BulkImportResult> BulkImportFileAsync(
        Stream stream,
        string? mappingJson,
        bool syncCatalog,
        bool autoCreateEntities,
        CancellationToken cancellationToken = default)
    {
        var parsed = await _importParser.ParseAsync(stream, mappingJson, cancellationToken);
        if (parsed.Count == 0)
        {
            throw new ValidationException("El archivo no contiene filas para importar.");
        }
        if (parsed.Count > 10_000) throw new ValidationException("El archivo supera el máximo de 10 000 filas por importación.");

        var rows = parsed
            .Select((row, index) => (RowNumber: index + 1, Product: MapImportedRow(row)))
            .ToList();

        return await ImportRowsAsync(rows, autoCreateEntities, syncCatalog, cancellationToken);
    }

    private Task<BulkImportResult> ImportRowsAsync(
        IReadOnlyList<(int RowNumber, BulkImportProductRow Product)> rows,
        bool autoCreateEntities,
        bool syncCatalog,
        CancellationToken cancellationToken) =>
        _unitOfWork.ExecuteInTransactionAsync(
            () => ImportRowsCoreAsync(rows, autoCreateEntities, syncCatalog, cancellationToken), cancellationToken);

    private async Task<BulkImportResult> ImportRowsCoreAsync(
        IReadOnlyList<(int RowNumber, BulkImportProductRow Product)> rows,
        bool autoCreateEntities,
        bool syncCatalog,
        CancellationToken cancellationToken)
    {
        var result = new BulkImportResult();
        var brands = (await _brands.GetAllAsync(false, cancellationToken))
            .GroupBy(brand => Normalize(brand.Nombre)).ToDictionary(group => group.Key, group => group.First(), StringComparer.Ordinal);
        var categories = (await _categories.GetAllAsync(false, cancellationToken))
            .GroupBy(category => Normalize(category.Name)).ToDictionary(group => group.Key, group => group.First(), StringComparer.Ordinal);
        var stored = await _products.GetAllForImportAsync(cancellationToken);
        var existing = stored.ToDictionary(product => Normalize(product.Codigo), StringComparer.Ordinal);
        var commercialOwners = stored.ToDictionary(product => Normalize(product.CodigoComer), product => Normalize(product.Codigo), StringComparer.Ordinal);
        var seenCodes = new HashSet<string>(StringComparer.Ordinal);
        var keepCodes = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var (rowNumber, row) in rows)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var codigo = row.Codigo?.Trim() ?? string.Empty;
            var codigoComer = row.CodigoComer?.Trim() ?? string.Empty;
            var producto = row.Producto?.Trim() ?? string.Empty;
            var marcaNombre = row.MarcaNombre?.Trim() ?? string.Empty;
            var categoriaNombre = row.CategoriaNombre?.Trim() ?? string.Empty;
            var prefix = $"Fila {rowNumber}: ";
            if (string.IsNullOrWhiteSpace(codigo) || string.IsNullOrWhiteSpace(codigoComer) ||
                string.IsNullOrWhiteSpace(producto) || string.IsNullOrWhiteSpace(marcaNombre) ||
                string.IsNullOrWhiteSpace(categoriaNombre) || IsVoid(marcaNombre) || IsVoid(categoriaNombre) || IsVoid(producto) ||
                Normalize(producto).StartsWith("elim", StringComparison.Ordinal) || Normalize(producto).StartsWith("xxxx", StringComparison.Ordinal) ||
                Normalize(producto).Contains("no activo", StringComparison.Ordinal))
            {
                result.Skipped++;
                result.Errors.Add(prefix + "faltan campos obligatorios o la fila está anulada. No se generaron datos de reemplazo.");
                continue;
            }
            if (codigo.Length > 60 || codigoComer.Length > 60 || producto.Length > 220 ||
                marcaNombre.Length > 120 || categoriaNombre.Length > 120 ||
                (row.Descripcion?.Length ?? 0) > 5000 || (row.FichaTecnica?.Length ?? 0) > 10000)
            {
                result.Failed++;
                result.Errors.Add(prefix + "el código, nombre o descripción supera la longitud permitida.");
                continue;
            }
            var normalizedCode = Normalize(codigo);
            if (!seenCodes.Add(normalizedCode))
            {
                result.Duplicates++;
                result.Errors.Add(prefix + $"el código «{codigo}» está repetido en el archivo; se conserva la primera fila válida.");
                continue;
            }
            var commercialKey = Normalize(codigoComer);
            if (commercialOwners.TryGetValue(commercialKey, out var owner) && owner != normalizedCode)
            {
                result.Failed++;
                result.Errors.Add(prefix + $"el código comercial «{codigoComer}» pertenece a otro producto.");
                continue;
            }
            if ((!brands.ContainsKey(Normalize(marcaNombre)) || !categories.ContainsKey(Normalize(categoriaNombre))) && !autoCreateEntities)
            {
                result.Failed++;
                result.Errors.Add(prefix + "la marca o categoría no existe; créala o activa su creación durante la importación.");
                continue;
            }
            if (!brands.TryGetValue(Normalize(marcaNombre), out var brand))
            {
                brand = new Brand { Nombre = marcaNombre, IsActive = true, CreatedAt = DateTime.UtcNow };
                await _brands.AddAsync(brand, cancellationToken);
                brands[Normalize(marcaNombre)] = brand;
                result.MarcasCreated++;
            }
            if (!categories.TryGetValue(Normalize(categoriaNombre), out var category))
            {
                category = new Category { Name = categoriaNombre, Description = categoriaNombre, IsActive = true, CreatedAt = DateTime.UtcNow };
                await _categories.AddAsync(category, cancellationToken);
                categories[Normalize(categoriaNombre)] = category;
                result.CategoriasCreated++;
            }
            if (existing.TryGetValue(normalizedCode, out var product))
            {
                commercialOwners.Remove(Normalize(product.CodigoComer));
                product.CodigoComer = codigoComer.ToUpperInvariant();
                product.Producto = producto;
                product.Descripcion = Clean(row.Descripcion);
                product.FichaTecnica = Clean(row.FichaTecnica);
                if (category.Id == 0) product.Category = category;
                else product.CategoryId = category.Id;
                if (brand.Id == 0) product.Marca = brand;
                else product.MarcaId = brand.Id;
                if (row.IsActive.HasValue) product.IsActive = row.IsActive.Value;
                if (row.IsFeatured.HasValue) product.IsFeatured = row.IsFeatured.Value;
                // ORC preserves all existing photos, even if the Excel has other URLs.
                product.UpdatedAt = DateTime.UtcNow;
                result.Updated++;
            }
            else
            {
                product = new Product
                {
                    Codigo = codigo.ToUpperInvariant(), CodigoComer = codigoComer.ToUpperInvariant(), Producto = producto,
                    Descripcion = Clean(row.Descripcion), FichaTecnica = Clean(row.FichaTecnica),
                    IsActive = row.IsActive ?? true, IsFeatured = row.IsFeatured ?? false, CreatedAt = DateTime.UtcNow
                };
                ApplyImportedImages(product, row);
                if (category.Id == 0) product.Category = category;
                else product.CategoryId = category.Id;
                if (brand.Id == 0) product.Marca = brand;
                else product.MarcaId = brand.Id;
                await _products.AddAsync(product, cancellationToken);
                existing[normalizedCode] = product;
                result.Imported++;
            }
            commercialOwners[commercialKey] = normalizedCode;
            keepCodes.Add(product.Codigo);
        }

        if (syncCatalog && (keepCodes.Count == 0 || result.Failed > 0 || result.Skipped > 0))
            throw new ValidationException("No se sincronizó el catálogo: corrige las filas incompletas o con errores. Ningún producto se modificó ni eliminó.");
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        if (syncCatalog)
        {
            var removed = await _products.PruneCatalogAsync(keepCodes, cancellationToken);
            result.Removed = removed.Products;
            result.MarcasRemoved = removed.Brands;
            result.CategoriasRemoved = removed.Categories;
        }
        return result;
    }

    private static void ApplyImportedImages(Product product, BulkImportProductRow row)
    {
        if (!string.IsNullOrWhiteSpace(row.ImagenPrincipal)) product.ImagenPrincipal = SanitizeImageUrl(row.ImagenPrincipal);
        if (!string.IsNullOrWhiteSpace(row.Imagen2)) product.Imagen2 = SanitizeImageUrl(row.Imagen2);
        if (!string.IsNullOrWhiteSpace(row.Imagen3)) product.Imagen3 = SanitizeImageUrl(row.Imagen3);
        if (!string.IsNullOrWhiteSpace(row.Imagen4)) product.Imagen4 = SanitizeImageUrl(row.Imagen4);
    }

    private static BulkImportProductRow MapImportedRow(IReadOnlyDictionary<string, string> row) => new()
    {
        Codigo = Get(row, "codigo"),
        CodigoComer = Get(row, "codigoComer"),
        Producto = Get(row, "producto"),
        MarcaNombre = Get(row, "marcaNombre"),
        CategoriaNombre = Get(row, "categoriaNombre"),
        Descripcion = Get(row, "descripcion"),
        FichaTecnica = Get(row, "fichaTecnica"),
        ImagenPrincipal = Get(row, "imagenPrincipal"),
        Imagen2 = Get(row, "imagen2"),
        Imagen3 = Get(row, "imagen3"),
        Imagen4 = Get(row, "imagen4"),
        IsActive = ParseBool(Get(row, "isActive")),
        IsFeatured = ParseBool(Get(row, "isFeatured"))
    };

    private static string? Get(IReadOnlyDictionary<string, string> row, string key) =>
        row.TryGetValue(key, out var value) && !string.IsNullOrWhiteSpace(value) ? value : null;

    private static bool? ParseBool(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        var normalized = Normalize(value);
        if (normalized is "si" or "true" or "1" or "activo" or "destacado" or "yes" or "x") return true;
        if (normalized is "no" or "false" or "0" or "inactivo" or "normal") return false;
        return null;
    }

    private async Task EnsureCodesAvailableAsync(
        string codigo,
        string codigoComer,
        int? excludeId,
        CancellationToken cancellationToken)
    {
        if (await _products.CodigoExistsAsync(codigo, excludeId, cancellationToken))
        {
            throw new ValidationException($"El código «{codigo}» ya existe.");
        }

        if (await _products.CodigoComerExistsAsync(codigoComer, excludeId, cancellationToken))
        {
            throw new ValidationException($"El código comercial «{codigoComer}» ya existe.");
        }
    }

    private async Task<(Category Category, Brand Brand)> GetReferencesAsync(
        int categoryId,
        int brandId,
        CancellationToken cancellationToken)
    {
        var category = await _categories.GetByIdAsync(categoryId, cancellationToken)
            ?? throw new ValidationException("La categoría seleccionada no existe.");
        var brand = await _brands.GetByIdAsync(brandId, cancellationToken)
            ?? throw new ValidationException("La marca seleccionada no existe.");

        return (category, brand);
    }

    private static void NormalizeQuery(ProductQuery query)
    {
        query.Page = Math.Max(1, query.Page);
        query.PageSize = Math.Clamp(query.PageSize, 1, 100);
        query.Search = string.IsNullOrWhiteSpace(query.Search) ? null : query.Search.Trim();
    }

    private static string? Clean(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static bool HasImage(Product product) =>
        !string.IsNullOrWhiteSpace(product.ImagenPrincipal) ||
        !string.IsNullOrWhiteSpace(product.Imagen2) ||
        !string.IsNullOrWhiteSpace(product.Imagen3) ||
        !string.IsNullOrWhiteSpace(product.Imagen4);

    private static string? SanitizeImageUrl(string? url)
    {
        if (string.IsNullOrWhiteSpace(url)) return null;
        var trimmed = url.Trim();

        if (trimmed.Length > 2_000) return null;
        if (trimmed.StartsWith("data:image/", StringComparison.OrdinalIgnoreCase)) return trimmed;
        if (trimmed.StartsWith("/", StringComparison.Ordinal)) return trimmed;

        return Uri.TryCreate(trimmed, UriKind.Absolute, out var uri) &&
               (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps)
            ? trimmed
            : null;
    }

    private static int ExtractNumericSuffix(string code)
    {
        var digits = new string(code.SkipWhile(c => !char.IsDigit(c)).TakeWhile(char.IsDigit).ToArray());
        return int.TryParse(digits, NumberStyles.Integer, CultureInfo.InvariantCulture, out var value) ? value : 0;
    }

    private static bool IsVoid(string value) => VoidLabels.Contains(Normalize(value));

    private static string Normalize(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return string.Empty;
        var decomposed = value.Trim().ToLowerInvariant().Normalize(NormalizationForm.FormD);
        var builder = new StringBuilder(decomposed.Length);
        foreach (var character in decomposed)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(character) != UnicodeCategory.NonSpacingMark)
            {
                builder.Append(character);
            }
        }

        return builder.ToString().Normalize(NormalizationForm.FormC);
    }
}
