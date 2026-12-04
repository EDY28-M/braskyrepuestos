using Brasky.Application.Abstractions.Persistence;
using Brasky.Application.Abstractions.Security;
using Brasky.Application.Common.Exceptions;
using Brasky.Application.DTOs.Users;
using Brasky.Application.Mapping;
using Brasky.Domain.Entities;

namespace Brasky.Application.Services;

public sealed class UserService
{
    private readonly IUserRepository _users;
    private readonly IRoleRepository _roles;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IUnitOfWork _unitOfWork;

    public UserService(
        IUserRepository users,
        IRoleRepository roles,
        IPasswordHasher passwordHasher,
        IUnitOfWork unitOfWork)
    {
        _users = users;
        _roles = roles;
        _passwordHasher = passwordHasher;
        _unitOfWork = unitOfWork;
    }

    public async Task<IReadOnlyList<UserDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var users = await _users.GetAllAsync(cancellationToken);
        return users.Select(user => user.ToDto()).ToList();
    }

    public async Task<UserDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var user = await _users.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Usuario no encontrado.");
        return user.ToDto();
    }

    public async Task<UserDto> CreateAsync(CreateUserRequest request, CancellationToken cancellationToken = default)
    {
        await EnsureUniqueAsync(request.Username, request.Email, null, cancellationToken);
        await EnsureRoleAsync(request.RoleId, cancellationToken);

        var user = new User
        {
            Username = request.Username.Trim(),
            Email = request.Email.Trim().ToLowerInvariant(),
            PasswordHash = _passwordHasher.Hash(request.Password),
            RoleId = request.RoleId,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        await _users.AddAsync(user, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return (await _users.GetByIdAsync(user.Id, cancellationToken))!.ToDto();
    }

    public async Task<UserDto> UpdateAsync(int id, UpdateUserRequest request, CancellationToken cancellationToken = default)
    {
        var user = await _users.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Usuario no encontrado.");

        await EnsureUniqueAsync(request.Username, request.Email, id, cancellationToken);
        await EnsureRoleAsync(request.RoleId, cancellationToken);

        user.Username = request.Username.Trim();
        user.Email = request.Email.Trim().ToLowerInvariant();
        user.RoleId = request.RoleId;
        if (request.IsActive.HasValue)
        {
            user.IsActive = request.IsActive.Value;
        }
        user.UpdatedAt = DateTime.UtcNow;

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return (await _users.GetByIdAsync(id, cancellationToken))!.ToDto();
    }

    public async Task ChangePasswordAsync(int id, ChangePasswordRequest request, CancellationToken cancellationToken = default)
    {
        var user = await _users.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Usuario no encontrado.");

        user.PasswordHash = _passwordHasher.Hash(request.NewPassword);
        user.UpdatedAt = DateTime.UtcNow;
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAsync(int id, int currentUserId, CancellationToken cancellationToken = default)
    {
        if (id == currentUserId)
        {
            throw new ValidationException("No puedes eliminar tu propia cuenta.");
        }

        var user = await _users.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Usuario no encontrado.");

        _users.Remove(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    private async Task EnsureUniqueAsync(string username, string email, int? excludeId, CancellationToken cancellationToken)
    {
        if (await _users.UsernameExistsAsync(username.Trim(), excludeId, cancellationToken))
        {
            throw new ValidationException("Ya existe un usuario con ese nombre.");
        }

        if (await _users.EmailExistsAsync(email.Trim(), excludeId, cancellationToken))
        {
            throw new ValidationException("Ya existe una cuenta con ese correo.");
        }
    }

    private async Task EnsureRoleAsync(int roleId, CancellationToken cancellationToken)
    {
        if (await _roles.GetByIdAsync(roleId, cancellationToken) is null)
        {
            throw new ValidationException("El rol seleccionado no existe.");
        }
    }
}
