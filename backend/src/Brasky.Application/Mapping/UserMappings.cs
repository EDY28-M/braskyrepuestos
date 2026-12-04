using Brasky.Application.DTOs.Users;
using Brasky.Domain.Entities;

namespace Brasky.Application.Mapping;

public static class UserMappings
{
    public static UserDto ToDto(this User user) => new()
    {
        Id = user.Id,
        Username = user.Username,
        Email = user.Email,
        Role = user.Role?.Name ?? string.Empty,
        RoleId = user.RoleId,
        IsActive = user.IsActive,
        CreatedAt = user.CreatedAt
    };
}
