using Brasky.Application.Abstractions.Persistence;
using Brasky.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Brasky.Infrastructure.Persistence.Repositories;

public sealed class UserRepository : IUserRepository
{
    private readonly BraskyDbContext _db;

    public UserRepository(BraskyDbContext db) => _db = db;

    public async Task<IReadOnlyList<User>> GetAllAsync(CancellationToken cancellationToken = default) =>
        await _db.Users
            .AsNoTracking()
            .Include(user => user.Role)
            .OrderBy(user => user.Username)
            .ToListAsync(cancellationToken);

    public Task<User?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        _db.Users
            .Include(user => user.Role)
            .FirstOrDefaultAsync(user => user.Id == id, cancellationToken);

    public Task<User?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default) =>
        _db.Users
            .Include(user => user.Role)
            .FirstOrDefaultAsync(user => user.Username == username, cancellationToken);

    public Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default) =>
        _db.Users
            .Include(user => user.Role)
            .FirstOrDefaultAsync(user => user.Email == email, cancellationToken);

    public Task<User?> GetByResetTokenHashAsync(string tokenHash, CancellationToken cancellationToken = default) =>
        _db.Users
            .Include(user => user.Role)
            .FirstOrDefaultAsync(user => user.PasswordResetTokenHash == tokenHash, cancellationToken);

    public Task<bool> UsernameExistsAsync(string username, int? excludeId, CancellationToken cancellationToken = default) =>
        _db.Users.AnyAsync(user =>
            (excludeId == null || user.Id != excludeId) && user.Username == username, cancellationToken);

    public Task<bool> EmailExistsAsync(string email, int? excludeId, CancellationToken cancellationToken = default) =>
        _db.Users.AnyAsync(user =>
            (excludeId == null || user.Id != excludeId) && user.Email == email, cancellationToken);

    public async Task AddAsync(User user, CancellationToken cancellationToken = default) =>
        await _db.Users.AddAsync(user, cancellationToken);

    public void Remove(User user) => _db.Users.Remove(user);
}
