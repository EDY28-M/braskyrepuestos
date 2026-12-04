using Brasky.Application.DTOs.Products;
using Brasky.Domain.Entities;

namespace Brasky.Application.Abstractions.Persistence;

public interface IProductRepository
{
    Task<IReadOnlyList<Product>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Product>> GetAllForImportAsync(CancellationToken cancellationToken = default);
    Task<Product?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<(IReadOnlyList<Product> Items, int Total)> GetPagedAsync(
        ProductQuery query,
        CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Product>> GetRecentAsync(int limit, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<string>> GetCodesAsync(CancellationToken cancellationToken = default);
    Task<bool> CodeExistsAsync(string codigo, string codigoComer, int? excludeId, CancellationToken cancellationToken = default);
    Task<bool> CodigoExistsAsync(string codigo, int? excludeId, CancellationToken cancellationToken = default);
    Task<bool> CodigoComerExistsAsync(string codigoComer, int? excludeId, CancellationToken cancellationToken = default);
    Task<bool> AnyByCategoryAsync(int categoryId, CancellationToken cancellationToken = default);
    Task<bool> AnyByBrandAsync(int brandId, CancellationToken cancellationToken = default);
    Task<int> CountAsync(CancellationToken cancellationToken = default);
    Task AddAsync(Product product, CancellationToken cancellationToken = default);
    Task AddRangeAsync(IEnumerable<Product> products, CancellationToken cancellationToken = default);
    void Remove(Product product);
    Task<int> DeleteAllAsync(CancellationToken cancellationToken = default);
    Task<(int Products, int Brands, int Categories)> PruneCatalogAsync(IReadOnlyCollection<string> keepCodes, CancellationToken cancellationToken = default);
}
