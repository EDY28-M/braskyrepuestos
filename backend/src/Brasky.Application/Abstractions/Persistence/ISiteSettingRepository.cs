using Brasky.Domain.Entities;

namespace Brasky.Application.Abstractions.Persistence;

public interface ISiteSettingRepository
{
    Task<SiteSetting?> GetAsync(CancellationToken cancellationToken = default);
    Task AddAsync(SiteSetting setting, CancellationToken cancellationToken = default);
}
