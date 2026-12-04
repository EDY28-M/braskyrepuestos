using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Brasky.Application.DTOs.Users;
using Brasky.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Brasky.Api.Controllers;

[ApiController]
[Route("api/users")]
[Authorize(Roles = "Administrador")]
public sealed class UsersController : ControllerBase
{
    private readonly UserService _users;

    public UsersController(UserService users) => _users = users;

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken) =>
        Ok(await _users.GetAllAsync(cancellationToken));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken) =>
        Ok(await _users.GetByIdAsync(id, cancellationToken));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserRequest request, CancellationToken cancellationToken)
    {
        var user = await _users.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = user.Id }, user);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateUserRequest request, CancellationToken cancellationToken) =>
        Ok(await _users.UpdateAsync(id, request, cancellationToken));

    [HttpPut("{id:int}/password")]
    public async Task<IActionResult> ChangePassword(int id, [FromBody] ChangePasswordRequest request, CancellationToken cancellationToken)
    {
        await _users.ChangePasswordAsync(id, request, cancellationToken);
        return Ok(new { message = "Contraseña actualizada correctamente." });
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        var currentUserId = int.TryParse(User.FindFirstValue(JwtRegisteredClaimNames.Sub), out var parsed)
            ? parsed
            : 0;

        await _users.DeleteAsync(id, currentUserId, cancellationToken);
        return Ok(new { message = "Usuario eliminado correctamente." });
    }
}
