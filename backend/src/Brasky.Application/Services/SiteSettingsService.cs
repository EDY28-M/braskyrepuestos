using Brasky.Application.Abstractions.Persistence;
using Brasky.Application.DTOs.SiteSettings;
using Brasky.Domain.Entities;
using Brasky.Application.Common.Exceptions;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace Brasky.Application.Services;

/// <summary>
/// Identidad e imágenes del sitio. Las escrituras se autorizan en el controlador.
/// </summary>
public sealed class SiteSettingsService
{
    private readonly ISiteSettingRepository _settings;
    private readonly IUnitOfWork _unitOfWork;
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public SiteSettingsService(ISiteSettingRepository settings, IUnitOfWork unitOfWork)
    {
        _settings = settings;
        _unitOfWork = unitOfWork;
    }

    public async Task<SiteSettingsDto> GetAsync(CancellationToken cancellationToken = default)
    {
        var setting = await GetOrCreateAsync(cancellationToken);
        return new SiteSettingsDto
        {
            LogoUrl = setting.LogoUrl,
            ShowcaseShape = setting.ShowcaseShape,
            UpdatedAt = setting.UpdatedAt,
            PageContent = setting.PageContentJson is null ? new() : JsonSerializer.Deserialize<SitePageContent>(setting.PageContentJson, JsonOptions) ?? new()
        };
    }

    public async Task<SiteSettingsDto> UpdateAsync(SaveSiteSettingsRequest request, CancellationToken cancellationToken = default)
    {
        var setting = await GetOrCreateAsync(cancellationToken);
        // MySQL DATETIME(6) preserves microseconds; clients round-trip the public revision.
        if (request.ExpectedUpdatedAt != setting.UpdatedAt)
            throw new ConflictException("La página cambió en otra sesión. Recarga los ajustes antes de guardar.");
        var content = request.PageContent ?? throw new ValidationException("Falta el contenido de la página.");
        if (content.Banners is null || content.Banners.Count > 12 || content.CompanyPhotos is null || content.CompanyPhotos.Count > 6)
            throw new ValidationException("Puedes publicar hasta 12 banners y 6 imágenes de empresa.");
        ValidateImage(request.LogoUrl, optional: true);
        foreach (var banner in content.Banners)
        {
            if (banner is null) throw new ValidationException("El banner no es válido.");
            ValidateImage(banner.ImageUrl);
            ValidateImage(banner.MobileImageUrl, optional: true);
            ValidateText(banner.Id, 64, "Identificador", required: true);
            ValidateText(banner.Alt, 200, "Descripción de imagen", required: true);
            ValidateText(banner.ButtonText, 60, "Texto del botón", required: true);
            if (string.IsNullOrWhiteSpace(banner.Link) || banner.Link.Length > 300 || !Regex.IsMatch(banner.Link, @"^/(?!/)[a-zA-Z0-9/\-_.~?=&%#]*$"))
                throw new ValidationException("El destino del banner debe ser una ruta de la página, por ejemplo /repuestos o /#envios.");
            if (banner.Layout is not ("default" or "shipping")) throw new ValidationException("El encuadre del banner no es válido.");
        }
        if (content.Banners.Select(b => b.Id).Distinct().Count() != content.Banners.Count || content.CompanyPhotos.Where(p => p is not null).Select(p => p.Id).Distinct().Count() != content.CompanyPhotos.Count)
            throw new ValidationException("Las imágenes deben tener identificadores únicos.");
        foreach (var photo in content.CompanyPhotos) ValidatePhoto(photo);
        if (content.ShippingImage is not null) ValidatePhoto(content.ShippingImage);
        setting.LogoUrl = string.IsNullOrWhiteSpace(request.LogoUrl) ? null : request.LogoUrl;
        setting.PageContentJson = JsonSerializer.Serialize(content, JsonOptions);
        // Store a revision that JS and MySQL can both round-trip exactly.
        var now = DateTime.UtcNow;
        setting.UpdatedAt = new DateTime(now.Ticks - now.Ticks % TimeSpan.TicksPerMillisecond, DateTimeKind.Utc);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return await GetAsync(cancellationToken);
    }

    private static void ValidatePhoto(SitePhoto? photo)
    {
        if (photo is null) throw new ValidationException("La imagen no es válida.");
        ValidateImage(photo.ImageUrl);
        ValidateText(photo.Id, 64, "Identificador", required: true);
        ValidateText(photo.Alt, 200, "Descripción de imagen", required: true);
        ValidateText(photo.Caption, 180, "Pie de imagen");
    }

    private static void ValidateText(string? value, int max, string label, bool required = false)
    {
        if ((required && string.IsNullOrWhiteSpace(value)) || (value?.Length ?? 0) > max)
            throw new ValidationException($"{label}: escribe {(required ? "entre 1 y " : "hasta ")}{max} caracteres.");
    }

    private static void ValidateImage(string? value, bool optional = false)
    {
        if (optional && string.IsNullOrWhiteSpace(value)) return;
        if (value is null || !Regex.IsMatch(value, @"^(?:/api/site-settings/images/[a-f0-9]{32}\.(?:png|jpg|webp)|/images/editorial/[a-z0-9-]+\.webp|/brand/braksy-(?:original|blanco|blanco-compact)\.png)$"))
            throw new ValidationException("Selecciona una imagen subida desde Personalización de página.");
    }

    private async Task<SiteSetting> GetOrCreateAsync(CancellationToken cancellationToken)
    {
        var setting = await _settings.GetAsync(cancellationToken);
        if (setting is not null) return setting;

        setting = new SiteSetting
        {
            LogoUrl = "/brand/braksy-original.png",
            ShowcaseShape = "plate",
            UpdatedAt = DateTime.UtcNow
        };
        await _settings.AddAsync(setting, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return setting;
    }
}
