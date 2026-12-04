using Brasky.Application.Abstractions.Persistence;
using Brasky.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Brasky.Infrastructure.Persistence.Repositories;

public sealed class CategoryRepository : ICategoryRepository
{
    private readonly BraskyDbContext _db;

    public CategoryRepository(BraskyDbContext db) => _db = db;

    public async Task<IReadOnlyList<Category>> GetAllAsync(
        bool onlyActive = false,
        CancellationToken cancellationToken = default)
    {
        var query = _db.Categories.AsNoTracking().AsQueryable();
        if (onlyActive)
        {
            query = query.Where(category => category.IsActive);
        }

        return await query.OrderBy(category => category.DisplayOrder == 0)
            .ThenBy(category => category.DisplayOrder)
            .ThenBy(category => category.Name)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<(Category Category, int ProductCount)>> GetAllWithProductCountAsync(
        bool onlyActive = false,
        CancellationToken cancellationToken = default)
    {
        var query = _db.Categories.AsNoTracking().AsQueryable();
        if (onlyActive)
        {
            query = query.Where(category => category.IsActive);
        }

        var rows = await query
            .OrderBy(category => category.DisplayOrder == 0)
            .ThenBy(category => category.DisplayOrder)
            .ThenBy(category => category.Name)
            .Select(category => new
            {
                Category = category,
                ProductCount = onlyActive
                    ? category.Products.Count(product => product.IsActive &&
                        ((product.ImagenPrincipal != null && product.ImagenPrincipal != "") ||
                         (product.Imagen2 != null && product.Imagen2 != "") ||
                         (product.Imagen3 != null && product.Imagen3 != "") ||
                         (product.Imagen4 != null && product.Imagen4 != "")))
                    : category.Products.Count
            })
            .ToListAsync(cancellationToken);

        return rows.Select(row => (row.Category, row.ProductCount)).ToList();
    }

    public Task<Category?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        _db.Categories.FirstOrDefaultAsync(category => category.Id == id, cancellationToken);

    public async Task<IReadOnlyList<Category>> GetAllForUpdateAsync(CancellationToken cancellationToken = default) =>
        await _db.Categories.ToListAsync(cancellationToken);

    public Task<bool> NameExistsAsync(string name, int? excludeId, CancellationToken cancellationToken = default) =>
        _db.Categories.AnyAsync(category =>
            (excludeId == null || category.Id != excludeId) && category.Name == name, cancellationToken);

    public Task<bool> AnyAsync(CancellationToken cancellationToken = default) =>
        _db.Categories.AnyAsync(cancellationToken);

    public async Task AddAsync(Category category, CancellationToken cancellationToken = default) =>
        await _db.Categories.AddAsync(category, cancellationToken);

    public void Remove(Category category) => _db.Categories.Remove(category);

    public Task<int> DeleteAllAsync(CancellationToken cancellationToken = default) =>
        _db.Categories.ExecuteDeleteAsync(cancellationToken);
}
