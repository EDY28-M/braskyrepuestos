namespace Brasky.Domain.Entities;

public sealed class SiteSetting
{
    public int Id { get; set; }
    public string? LogoUrl { get; set; }
    public string? ShowcaseShape { get; set; } = "plate";
    public string? PageContentJson { get; set; }
    public DateTime UpdatedAt { get; set; }
}
