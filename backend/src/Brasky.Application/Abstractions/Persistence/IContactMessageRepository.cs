using Brasky.Domain.Entities;

namespace Brasky.Application.Abstractions.Persistence;

public interface IContactMessageRepository
{
    Task AddAsync(ContactMessage message, CancellationToken cancellationToken = default);
}
