using Brasky.Application.DTOs.Products;
using Brasky.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Brasky.Api.Controllers;

[ApiController]
[Route("api/products")]
[Authorize]
public sealed class ProductsController : ControllerBase
{
    private readonly ProductService _products;

    public ProductsController(ProductService products) => _products = products;

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken) =>
        Ok(await _products.GetAllAsync(cancellationToken));

    [HttpGet("recent")]
    public async Task<IActionResult> GetRecent([FromQuery] int limit = 10, CancellationToken cancellationToken = default) =>
        Ok(await _products.GetRecentAsync(limit, cancellationToken));

    [HttpGet("available")]
    public async Task<IActionResult> GetAvailable(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 12,
        [FromQuery] string? q = null,
        [FromQuery] int? categoryId = null,
        [FromQuery] bool onlyWithImages = true,
        [FromQuery] bool onlyActive = true,
        CancellationToken cancellationToken = default)
    {
        var query = new ProductQuery
        {
            Page = page,
            PageSize = pageSize,
            Search = q,
            CategoryId = categoryId,
            OnlyWithImages = onlyWithImages,
            OnlyActive = onlyActive
        };

        return Ok(await _products.GetPagedAsync(query, cancellationToken));
    }

    [HttpGet("generate-codes")]
    public async Task<IActionResult> GenerateCodes(CancellationToken cancellationToken) =>
        Ok(await _products.GenerateCodesAsync(cancellationToken));

    [HttpGet("check-codigo-available")]
    public async Task<IActionResult> CheckCodigo([FromQuery] string codigo, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(codigo))
        {
            return BadRequest(new { message = "El código es obligatorio." });
        }

        var available = await _products.IsCodigoAvailableAsync(codigo, cancellationToken);
        return Ok(new { codigo, isAvailable = available, available });
    }

    [HttpGet("check-codigo-comercial-available")]
    public async Task<IActionResult> CheckCodigoComercial([FromQuery] string codigoComer, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(codigoComer))
        {
            return BadRequest(new { message = "El código comercial es obligatorio." });
        }

        var available = await _products.IsCodigoComerAvailableAsync(codigoComer, cancellationToken);
        return Ok(new { codigoComer, isAvailable = available, available });
    }

    [HttpGet("public/active")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicActive(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 16,
        [FromQuery] string? q = null,
        [FromQuery] int? categoryId = null,
        [FromQuery] string? brandIds = null,
        CancellationToken cancellationToken = default)
    {
        var query = new ProductQuery
        {
            Page = page,
            PageSize = pageSize,
            Search = q,
            CategoryId = categoryId,
            BrandIds = ParseBrandIds(brandIds),
            OnlyWithImages = true,
            OnlyActive = true
        };

        return Ok(await _products.GetPagedAsync(query, cancellationToken));
    }

    [HttpGet("public/featured")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicFeatured(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 9,
        CancellationToken cancellationToken = default)
    {
        var query = new ProductQuery
        {
            Page = page,
            PageSize = pageSize,
            OnlyWithImages = true,
            OnlyActive = true,
            OnlyFeatured = true
        };

        return Ok(await _products.GetPagedAsync(query, cancellationToken));
    }

    [HttpGet("public/brands")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicBrands(
        [FromServices] BrandService brands,
        CancellationToken cancellationToken) =>
        Ok(await brands.GetPublicAsync(cancellationToken));

    [HttpGet("public/categories")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicCategories(
        [FromServices] CategoryService categories,
        CancellationToken cancellationToken) =>
        Ok(await categories.GetPublicAsync(cancellationToken));

    [HttpGet("public/{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicById(int id, CancellationToken cancellationToken) =>
        Ok(await _products.GetPublicByIdAsync(id, cancellationToken));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken) =>
        Ok(await _products.GetByIdAsync(id, cancellationToken));

    [HttpPost]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Create([FromBody] CreateProductRequest request, CancellationToken cancellationToken)
    {
        var product = await _products.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = product.Id }, product);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateProductRequest request, CancellationToken cancellationToken) =>
        Ok(await _products.UpdateAsync(id, request, cancellationToken));

    [HttpPatch("{id:int}/status")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateProductStatusRequest request, CancellationToken cancellationToken) =>
        Ok(await _products.UpdateStatusAsync(id, request.IsActive, cancellationToken));

    [HttpPatch("{id:int}/featured")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> UpdateFeatured(int id, [FromBody] UpdateProductFeaturedRequest request, CancellationToken cancellationToken) =>
        Ok(await _products.UpdateFeaturedAsync(id, request.IsFeatured, cancellationToken));

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _products.DeleteAsync(id, cancellationToken);
        return Ok(new { message = "Producto eliminado correctamente." });
    }

    [HttpDelete("delete-all")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> DeleteAll(CancellationToken cancellationToken)
    {
        await _products.DeleteAllAsync(cancellationToken);
        return Ok(new { message = "Todos los productos fueron eliminados." });
    }

    [HttpPost("bulk-import")]
    [Authorize(Roles = "Administrador")]
    [RequestSizeLimit(40_000_000)]
    public async Task<IActionResult> BulkImport([FromBody] BulkImportRequest request, CancellationToken cancellationToken) =>
        Ok(await _products.BulkImportAsync(request, cancellationToken));

    [HttpPost("bulk-import-file")]
    [Authorize(Roles = "Administrador")]
    [RequestSizeLimit(40_000_000)]
    public async Task<IActionResult> BulkImportFile(
        [FromForm] IFormFile file,
        [FromForm] string? mappingJson,
        [FromForm] bool syncCatalog,
        [FromForm] bool autoCreateEntities = true,
        CancellationToken cancellationToken = default)
    {
        if (file is null || file.Length == 0)
        {
            return BadRequest(new { message = "Selecciona un archivo Excel válido." });
        }

        if (file.Length > 32 * 1024 * 1024)
        {
            return BadRequest(new { message = "El archivo supera el máximo de 32 MB." });
        }

        if (Path.GetExtension(file.FileName).ToLowerInvariant() is not (".xlsx" or ".xls"))
            return BadRequest(new { message = "Selecciona un Excel .xlsx o .xls." });

        await using var stream = file.OpenReadStream();
        return Ok(await _products.BulkImportFileAsync(stream, mappingJson, syncCatalog, autoCreateEntities, cancellationToken));
    }

    private static IReadOnlyCollection<int> ParseBrandIds(string? brandIds) =>
        string.IsNullOrWhiteSpace(brandIds)
            ? Array.Empty<int>()
            : brandIds.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Select(value => int.TryParse(value, out var id) ? id : 0)
                .Where(id => id > 0)
                .ToArray();
}
