using Brasky.Domain.Entities;

namespace Brasky.Application.Abstractions.Persistence;

public interface IUserRepository
{
    Task<IReadOnlyList<User>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<User?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<User?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default);
    Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default);
    Task<User?> GetByResetTokenHashAsync(string tokenHash, CancellationToken cancellationToken = default);
    Task<bool> UsernameExistsAsync(string username, int? excludeId, CancellationToken cancellationToken = default);
    Task<bool> EmailExistsAsync(string email, int? excludeId, CancellationToken cancellationToken = default);
    Task AddAsync(User user, CancellationToken cancellationToken = default);
    void Remove(User user);
}
