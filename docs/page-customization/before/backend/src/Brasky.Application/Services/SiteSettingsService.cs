using Brasky.Application.Abstractions.Persistence;
using Brasky.Application.DTOs.SiteSettings;
using Brasky.Domain.Entities;

namespace Brasky.Application.Services;

/// <summary>
/// Solo lectura pública de la identidad del sitio. Personalización fue retirada
/// del panel, así que no se exponen operaciones de escritura ni carga de archivos.
/// </summary>
public sealed class SiteSettingsService
{
    private readonly ISiteSettingRepository _settings;
    private readonly IUnitOfWork _unitOfWork;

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
            UpdatedAt = setting.UpdatedAt
        };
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
