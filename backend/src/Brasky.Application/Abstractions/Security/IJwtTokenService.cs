using Brasky.Domain.Entities;

namespace Brasky.Application.Abstractions.Security;

public interface IJwtTokenService
{
    (string Token, DateTime ExpiresAt) Create(User user);
}
