using Brasky.Application.Abstractions.Persistence;
using Brasky.Application.DTOs.Products;
using Brasky.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Brasky.Infrastructure.Persistence.Repositories;

public sealed class ProductRepository : IProductRepository
{
    private readonly BraskyDbContext _db;

    public ProductRepository(BraskyDbContext db) => _db = db;

    public async Task<IReadOnlyList<Product>> GetAllAsync(CancellationToken cancellationToken = default) =>
        await _db.Products
            .Include(product => product.Category)
            .Include(product => product.Marca)
            .OrderByDescending(product => product.CreatedAt)
            .ThenByDescending(product => product.Id)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Product>> GetAllForImportAsync(CancellationToken cancellationToken = default) =>
        await _db.Products
            .AsTracking()
            .OrderByDescending(product => product.CreatedAt)
            .ToListAsync(cancellationToken);

    public Task<Product?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        _db.Products
            .Include(product => product.Category)
            .Include(product => product.Marca)
            .FirstOrDefaultAsync(product => product.Id == id, cancellationToken);

    public async Task<(IReadOnlyList<Product> Items, int Total)> GetPagedAsync(
        ProductQuery query,
        CancellationToken cancellationToken = default)
    {
        var products = _db.Products
            .AsNoTracking()
            .Include(product => product.Category)
            .Include(product => product.Marca)
            .AsQueryable();

        if (query.OnlyActive)
        {
            products = products.Where(product => product.IsActive);
        }

        if (query.OnlyFeatured)
        {
            products = products.Where(product => product.IsFeatured);
        }

        if (query.OnlyWithImages)
        {
            products = products.Where(product =>
                (product.ImagenPrincipal != null && product.ImagenPrincipal != "") ||
                (product.Imagen2 != null && product.Imagen2 != "") ||
                (product.Imagen3 != null && product.Imagen3 != "") ||
                (product.Imagen4 != null && product.Imagen4 != ""));
        }

        if (query.CategoryId is > 0)
        {
            products = products.Where(product => product.CategoryId == query.CategoryId);
        }

        if (query.BrandIds.Count > 0)
        {
            products = products.Where(product => query.BrandIds.Contains(product.MarcaId));
        }

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var terms = query.Search
                .Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Take(6);

            foreach (var term in terms)
            {
                var value = term;
                products = products.Where(product =>
                    product.Codigo.Contains(value) ||
                    product.CodigoComer.Contains(value) ||
                    product.Producto.Contains(value) ||
                    (product.Descripcion != null && product.Descripcion.Contains(value)) ||
                    (product.FichaTecnica != null && product.FichaTecnica.Contains(value)) ||
                    product.Category.Name.Contains(value) ||
                    product.Marca.Nombre.Contains(value));
            }
        }

        var total = await products.CountAsync(cancellationToken);

        var items = await products
            .OrderByDescending(product => product.IsFeatured)
            .ThenByDescending(product => product.CreatedAt)
            .ThenByDescending(product => product.Id)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        return (items, total);
    }

    public async Task<IReadOnlyList<Product>> GetRecentAsync(int limit, CancellationToken cancellationToken = default) =>
        await _db.Products
            .AsNoTracking()
            .Include(product => product.Category)
            .Include(product => product.Marca)
            .OrderByDescending(product => product.CreatedAt)
            .ThenByDescending(product => product.Id)
            .Take(limit)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<string>> GetCodesAsync(CancellationToken cancellationToken = default)
    {
        var pairs = await _db.Products
            .AsNoTracking()
            .Select(product => new { product.Codigo, product.CodigoComer })
            .ToListAsync(cancellationToken);

        return pairs
            .SelectMany(pair => new[] { pair.Codigo, pair.CodigoComer })
            .Where(code => !string.IsNullOrWhiteSpace(code))
            .ToList();
    }

    public Task<bool> CodeExistsAsync(
        string codigo,
        string codigoComer,
        int? excludeId,
        CancellationToken cancellationToken = default) =>
        _db.Products.AnyAsync(product =>
            (excludeId == null || product.Id != excludeId) &&
            (product.Codigo == codigo || product.CodigoComer == codigoComer), cancellationToken);

    public Task<bool> CodigoExistsAsync(string codigo, int? excludeId, CancellationToken cancellationToken = default) =>
        _db.Products.AnyAsync(product =>
            (excludeId == null || product.Id != excludeId) && product.Codigo == codigo, cancellationToken);

    public Task<bool> CodigoComerExistsAsync(string codigoComer, int? excludeId, CancellationToken cancellationToken = default) =>
        _db.Products.AnyAsync(product =>
            (excludeId == null || product.Id != excludeId) && product.CodigoComer == codigoComer, cancellationToken);

    public Task<bool> AnyByCategoryAsync(int categoryId, CancellationToken cancellationToken = default) =>
        _db.Products.AnyAsync(product => product.CategoryId == categoryId, cancellationToken);

    public Task<bool> AnyByBrandAsync(int brandId, CancellationToken cancellationToken = default) =>
        _db.Products.AnyAsync(product => product.MarcaId == brandId, cancellationToken);

    public Task<int> CountAsync(CancellationToken cancellationToken = default) =>
        _db.Products.CountAsync(cancellationToken);

    public async Task AddAsync(Product product, CancellationToken cancellationToken = default) =>
        await _db.Products.AddAsync(product, cancellationToken);

    public async Task AddRangeAsync(IEnumerable<Product> products, CancellationToken cancellationToken = default) =>
        await _db.Products.AddRangeAsync(products, cancellationToken);

    public void Remove(Product product) => _db.Products.Remove(product);

    public Task<int> DeleteAllAsync(CancellationToken cancellationToken = default) =>
        _db.Products.ExecuteDeleteAsync(cancellationToken);

    public async Task<(int Products, int Brands, int Categories)> PruneCatalogAsync(IReadOnlyCollection<string> keepCodes, CancellationToken cancellationToken = default)
    {
        if (keepCodes.Count == 0) throw new InvalidOperationException("No se puede sincronizar un catálogo vacío.");
        var products = await _db.Products.Where(product => !keepCodes.Contains(product.Codigo)).ExecuteDeleteAsync(cancellationToken);
        var brands = await _db.Brands.Where(brand => !brand.Products.Any()).ExecuteDeleteAsync(cancellationToken);
        var categories = await _db.Categories.Where(category => !category.Products.Any()).ExecuteDeleteAsync(cancellationToken);
        return (products, brands, categories);
    }
}
