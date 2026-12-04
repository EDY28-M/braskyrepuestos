using Brasky.Application.Abstractions.Persistence;
using Brasky.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Brasky.Infrastructure.Persistence.Repositories;

public sealed class SiteSettingRepository : ISiteSettingRepository
{
    private readonly BraskyDbContext _db;

    public SiteSettingRepository(BraskyDbContext db) => _db = db;

    public Task<SiteSetting?> GetAsync(CancellationToken cancellationToken = default) =>
        _db.SiteSettings.OrderBy(setting => setting.Id).FirstOrDefaultAsync(cancellationToken);

    public async Task AddAsync(SiteSetting setting, CancellationToken cancellationToken = default) =>
        await _db.SiteSettings.AddAsync(setting, cancellationToken);
}
