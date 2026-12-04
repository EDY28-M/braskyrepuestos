using Brasky.Domain.Entities;

namespace Brasky.Application.Abstractions.Persistence;

public interface IBrandRepository
{
    Task<IReadOnlyList<Brand>> GetAllAsync(bool onlyActive = false, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<(Brand Brand, int ProductCount)>> GetAllWithProductCountAsync(
        bool onlyActive = false,
        CancellationToken cancellationToken = default);
    Task<Brand?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<bool> NameExistsAsync(string nombre, int? excludeId, CancellationToken cancellationToken = default);
    Task<bool> AnyAsync(CancellationToken cancellationToken = default);
    Task AddAsync(Brand brand, CancellationToken cancellationToken = default);
    void Remove(Brand brand);
    Task<int> DeleteAllAsync(CancellationToken cancellationToken = default);
}
