using Brasky.Application.Abstractions.Persistence;
using Brasky.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Brasky.Infrastructure.Persistence.Repositories;

public sealed class RoleRepository : IRoleRepository
{
    private readonly BraskyDbContext _db;

    public RoleRepository(BraskyDbContext db) => _db = db;

    public async Task<IReadOnlyList<Role>> GetAllAsync(CancellationToken cancellationToken = default) =>
        await _db.Roles.AsNoTracking().OrderBy(role => role.Id).ToListAsync(cancellationToken);

    public Task<Role?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        _db.Roles.FirstOrDefaultAsync(role => role.Id == id, cancellationToken);
}
