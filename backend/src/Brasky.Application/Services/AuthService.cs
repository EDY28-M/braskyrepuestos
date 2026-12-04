using System.Security.Cryptography;
using System.Text;
using Brasky.Application.Abstractions.Persistence;
using Brasky.Application.Abstractions.Security;
using Brasky.Application.Common.Exceptions;
using Brasky.Application.DTOs.Auth;

namespace Brasky.Application.Services;

public sealed class AuthService
{
    private readonly IUserRepository _users;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtTokenService _jwtTokenService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IEmailDelivery _email;

    public AuthService(
        IUserRepository users,
        IPasswordHasher passwordHasher,
        IJwtTokenService jwtTokenService,
        IUnitOfWork unitOfWork, IEmailDelivery email)
    {
        _users = users;
        _passwordHasher = passwordHasher;
        _jwtTokenService = jwtTokenService;
        _unitOfWork = unitOfWork;
        _email = email;
    }

    public async Task<LoginResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        var user = await _users.GetByUsernameAsync(request.Username.Trim(), cancellationToken);

        if (user is null || !user.IsActive)
        {
            _passwordHasher.VerifyDummy(request.Password);
            throw new UnauthorizedException("Usuario o contraseña incorrectos.");
        }

        if (!_passwordHasher.Verify(request.Password, user.PasswordHash))
        {
            throw new UnauthorizedException("Usuario o contraseña incorrectos.");
        }

        var (token, expiresAt) = _jwtTokenService.Create(user);

        return new LoginResponse
        {
            Token = token,
            Username = user.Username,
            Email = user.Email,
            Role = user.Role.Name,
            ExpiresAt = expiresAt
        };
    }

    public async Task<string?> ForgotPasswordAsync(string email, CancellationToken cancellationToken = default)
    {
        var user = await _users.GetByEmailAsync(email.Trim(), cancellationToken);
        if (user is null || !user.IsActive)
        {
            return null;
        }

        var rawToken = Base64UrlEncode(RandomNumberGenerator.GetBytes(32));
        user.PasswordResetTokenHash = Sha256(rawToken);
        user.PasswordResetTokenExpiresAt = DateTime.UtcNow.AddMinutes(30);
        user.UpdatedAt = DateTime.UtcNow;

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        await _email.SendPasswordResetAsync(user.Email, rawToken, CancellationToken.None);
        return rawToken;
    }

    public async Task ResetPasswordAsync(string token, string newPassword, CancellationToken cancellationToken = default)
    {
        var user = await _users.GetByResetTokenHashAsync(Sha256(token), cancellationToken);

        if (user is null || user.PasswordResetTokenExpiresAt is null ||
            user.PasswordResetTokenExpiresAt < DateTime.UtcNow)
        {
            throw new ValidationException("El enlace es inválido o ha expirado.");
        }

        user.PasswordHash = _passwordHasher.Hash(newPassword);
        user.PasswordResetTokenHash = null;
        user.PasswordResetTokenExpiresAt = null;
        user.UpdatedAt = DateTime.UtcNow;

        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    private static string Sha256(string value)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(value));
        return Convert.ToHexString(bytes);
    }

    private static string Base64UrlEncode(byte[] bytes) =>
        Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_');
}
