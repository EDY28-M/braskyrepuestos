using Brasky.Domain.Entities;

namespace Brasky.Application.Abstractions.Persistence;

public interface ICategoryRepository
{
    Task<IReadOnlyList<Category>> GetAllAsync(bool onlyActive = false, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<(Category Category, int ProductCount)>> GetAllWithProductCountAsync(
        bool onlyActive = false,
        CancellationToken cancellationToken = default);
    Task<Category?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Category>> GetAllForUpdateAsync(CancellationToken cancellationToken = default);
    Task<bool> NameExistsAsync(string name, int? excludeId, CancellationToken cancellationToken = default);
    Task<bool> AnyAsync(CancellationToken cancellationToken = default);
    Task AddAsync(Category category, CancellationToken cancellationToken = default);
    void Remove(Category category);
    Task<int> DeleteAllAsync(CancellationToken cancellationToken = default);
}
