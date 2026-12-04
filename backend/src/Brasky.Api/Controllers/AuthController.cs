using Brasky.Api.Middleware;
using Brasky.Application;
using Brasky.Application.Abstractions.Security;
using Brasky.Application.DTOs.Auth;
using Brasky.Application.Services;
using Brasky.Infrastructure;
using Brasky.Infrastructure.Persistence;
using Brasky.Infrastructure.Settings;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Brasky.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    private readonly AuthService _authService;
    private readonly ILogger<AuthController> _logger;
    private readonly IHostEnvironment _environment;

    public AuthController(
        AuthService authService,
        ILogger<AuthController> logger,
        IHostEnvironment environment)
    {
        _authService = authService;
        _logger = logger;
        _environment = environment;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request, CancellationToken cancellationToken)
    {
        var response = await _authService.LoginAsync(request, cancellationToken);
        _logger.LogInformation("Inicio de sesión correcto para {Username}.", response.Username);
        return Ok(response);
    }

    [HttpPost("forgot-password")]
    [AllowAnonymous]
    [EnableRateLimiting("login")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest request, CancellationToken cancellationToken)
    {
        var token = await _authService.ForgotPasswordAsync(request.Email, cancellationToken);

        if (token is not null)
        {
            _logger.LogInformation("Solicitud de restablecimiento para {Email}.", request.Email);
        }

        var payload = new Dictionary<string, object>
        {
            ["message"] = "Si el correo está registrado, recibirás instrucciones para restablecer tu contraseña."
        };

        if (_environment.IsDevelopment() && token is not null)
        {
            payload["resetToken"] = token;
            payload["resetUrl"] = $"/admin/reset-password?token={token}";
        }

        return Ok(payload);
    }

    [HttpPost("reset-password")]
    [AllowAnonymous]
    [EnableRateLimiting("login")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request, CancellationToken cancellationToken)
    {
        await _authService.ResetPasswordAsync(request.Token, request.NewPassword, cancellationToken);
        return Ok(new { message = "Contraseña actualizada correctamente." });
    }

    [HttpPost("logout")]
    [Authorize]
    public IActionResult Logout() => Ok(new { message = "Sesión cerrada correctamente." });

    [HttpGet("ping")]
    [AllowAnonymous]
    public IActionResult Ping() => Ok(new { status = "ok", timestamp = DateTime.UtcNow });
}
