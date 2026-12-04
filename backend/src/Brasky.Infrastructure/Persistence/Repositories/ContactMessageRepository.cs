using Brasky.Application.Abstractions.Persistence;
using Brasky.Domain.Entities;

namespace Brasky.Infrastructure.Persistence.Repositories;

public sealed class ContactMessageRepository : IContactMessageRepository
{
    private readonly BraskyDbContext _db;

    public ContactMessageRepository(BraskyDbContext db) => _db = db;

    public async Task AddAsync(ContactMessage message, CancellationToken cancellationToken = default) =>
        await _db.ContactMessages.AddAsync(message, cancellationToken);
}
