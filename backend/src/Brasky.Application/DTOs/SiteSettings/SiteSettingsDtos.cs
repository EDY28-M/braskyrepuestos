namespace Brasky.Application.DTOs.SiteSettings;

public sealed class SiteSettingsDto
{
    public string? LogoUrl { get; set; }
    public string? ShowcaseShape { get; set; }
    public DateTime UpdatedAt { get; set; }
    public SitePageContent PageContent { get; set; } = new();
}

public sealed class SaveSiteSettingsRequest
{
    public string? LogoUrl { get; set; }
    public DateTime ExpectedUpdatedAt { get; set; }
    public SitePageContent? PageContent { get; set; }
}

public sealed class SiteBanner
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string ImageUrl { get; set; } = "";
    public string? MobileImageUrl { get; set; }
    public string Alt { get; set; } = "";
    public string ButtonText { get; set; } = "Ver catálogo";
    public string Link { get; set; } = "/repuestos";
    public string Layout { get; set; } = "default";
}

public sealed class SitePhoto
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string ImageUrl { get; set; } = "";
    public string Alt { get; set; } = "";
    public string Caption { get; set; } = "";
}

public sealed class SitePageContent
{
    public List<SiteBanner> Banners { get; set; } = [
        new() { Id = "parts", ImageUrl = "/images/editorial/hero-parts.webp", MobileImageUrl = "/images/editorial/hero-parts-mobile.webp", Alt = "Repuestos para tu vehículo", ButtonText = "Ver catálogo" },
        new() { Id = "transmission", ImageUrl = "/images/editorial/hero-transmission.webp", MobileImageUrl = "/images/editorial/hero-transmission-mobile.webp", Alt = "Piezas para seguir en movimiento", ButtonText = "Explorar líneas" },
        new() { Id = "shipping", ImageUrl = "/images/editorial/shipping-editorial.webp", MobileImageUrl = "/images/editorial/shipping-editorial-mobile.webp", Alt = "Tu repuesto llega hasta donde estás", ButtonText = "Ver envíos", Link = "/#envios", Layout = "shipping" }
    ];
    public List<SitePhoto> CompanyPhotos { get; set; } = [
        new() { Id = "parts", ImageUrl = "/images/editorial/hero-parts.webp", Alt = "Composición ilustrativa de repuestos para transporte liviano y pesado", Caption = "Repuestos para tu vehículo" },
        new() { Id = "transmission", ImageUrl = "/images/editorial/hero-transmission.webp", Alt = "Composición ilustrativa de embrague y transmisión", Caption = "Embrague y transmisión" },
        new() { Id = "shipping", ImageUrl = "/images/editorial/shipping-editorial.webp", Alt = "Preparación ilustrativa de un repuesto para despacho", Caption = "Preparación y envío de repuestos" }
    ];
    public SitePhoto? ShippingImage { get; set; } = new() { Id = "peru", ImageUrl = "/images/editorial/envios-peru.webp", Alt = "Ilustración del mapa del Perú con rutas de envío, camión y paquetes", Caption = "Envíos a provincias · Imagen referencial" };
}
