using Brasky.Application.Abstractions.Persistence;
using Brasky.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Brasky.Infrastructure.Persistence.Repositories;

public sealed class BrandRepository : IBrandRepository
{
    private readonly BraskyDbContext _db;

    public BrandRepository(BraskyDbContext db) => _db = db;

    public async Task<IReadOnlyList<Brand>> GetAllAsync(
        bool onlyActive = false,
        CancellationToken cancellationToken = default)
    {
        var query = _db.Brands.AsNoTracking().AsQueryable();
        if (onlyActive)
        {
            query = query.Where(brand => brand.IsActive);
        }

        return await query.OrderBy(brand => brand.Nombre).ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<(Brand Brand, int ProductCount)>> GetAllWithProductCountAsync(
        bool onlyActive = false,
        CancellationToken cancellationToken = default)
    {
        var query = _db.Brands.AsNoTracking().AsQueryable();
        if (onlyActive)
        {
            query = query.Where(brand => brand.IsActive);
        }

        var rows = await query
            .OrderBy(brand => brand.Nombre)
            .Select(brand => new { Brand = brand, ProductCount = brand.Products.Count })
            .ToListAsync(cancellationToken);

        return rows.Select(row => (row.Brand, row.ProductCount)).ToList();
    }

    public Task<Brand?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        _db.Brands.FirstOrDefaultAsync(brand => brand.Id == id, cancellationToken);

    public Task<bool> NameExistsAsync(string nombre, int? excludeId, CancellationToken cancellationToken = default) =>
        _db.Brands.AnyAsync(brand =>
            (excludeId == null || brand.Id != excludeId) && brand.Nombre == nombre, cancellationToken);

    public Task<bool> AnyAsync(CancellationToken cancellationToken = default) =>
        _db.Brands.AnyAsync(cancellationToken);

    public async Task AddAsync(Brand brand, CancellationToken cancellationToken = default) =>
        await _db.Brands.AddAsync(brand, cancellationToken);

    public void Remove(Brand brand) => _db.Brands.Remove(brand);

    public Task<int> DeleteAllAsync(CancellationToken cancellationToken = default) =>
        _db.Brands.ExecuteDeleteAsync(cancellationToken);
}
