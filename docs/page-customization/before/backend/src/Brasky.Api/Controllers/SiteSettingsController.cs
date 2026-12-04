using Brasky.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Brasky.Api.Controllers;

[ApiController]
[Route("api/site-settings")]
public sealed class SiteSettingsController : ControllerBase
{
    private readonly SiteSettingsService _settings;

    public SiteSettingsController(SiteSettingsService settings) => _settings = settings;

    /// <summary>
    /// Ajustes públicos que consume el sitio: logo y forma de la vitrina.
    /// La administración de estos valores se retiró junto con Personalización.
    /// </summary>
    [HttpGet("public")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublic(CancellationToken cancellationToken) =>
        Ok(await _settings.GetAsync(cancellationToken));
}
