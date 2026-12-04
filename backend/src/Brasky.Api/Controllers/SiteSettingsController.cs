using Brasky.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Brasky.Api.Services;
using Brasky.Application.DTOs.SiteSettings;
using Microsoft.Net.Http.Headers;

namespace Brasky.Api.Controllers;

[ApiController]
[Route("api/site-settings")]
public sealed class SiteSettingsController : ControllerBase
{
    private readonly SiteSettingsService _settings;
    private readonly SiteImageStore _images;

    public SiteSettingsController(SiteSettingsService settings, SiteImageStore images)
    {
        _settings = settings;
        _images = images;
    }

    /// <summary>
    /// Identidad y contenido editorial del sitio público.
    /// </summary>
    [HttpGet("public")]
    [AllowAnonymous]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> GetPublic(CancellationToken cancellationToken) =>
        Ok(await _settings.GetAsync(cancellationToken));

    [HttpGet]
    [Authorize(Roles = "Administrador")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> Get(CancellationToken cancellationToken) =>
        Ok(await _settings.GetAsync(cancellationToken));

    [HttpPut]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Update([FromBody] SaveSiteSettingsRequest request, CancellationToken cancellationToken) =>
        Ok(await _settings.UpdateAsync(request, cancellationToken));

    [HttpPost("images")]
    [Authorize(Roles = "Administrador")]
    [RequestSizeLimit(9 * 1024 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = 9 * 1024 * 1024)]
    public async Task<IActionResult> Upload([FromForm] IFormFile file, CancellationToken cancellationToken) =>
        Ok(new { url = await _images.SaveAsync(file, cancellationToken) });

    [HttpGet("images/{filename}")]
    [AllowAnonymous]
    public IActionResult Image(string filename)
    {
        var image = _images.Find(filename);
        if (image is null) return NotFound();
        Response.Headers.CacheControl = "public, max-age=31536000, immutable";
        return PhysicalFile(image.Value.Path, image.Value.ContentType,
            lastModified: System.IO.File.GetLastWriteTimeUtc(image.Value.Path),
            entityTag: new EntityTagHeaderValue($"\"{filename}\""), enableRangeProcessing: true);
    }
}
