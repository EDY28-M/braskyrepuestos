namespace Brasky.Infrastructure.Settings;

public sealed class SeedOptions
{
    public const string SectionName = "Seed";

    public string AdminUsername { get; set; } = "admin";
    public string AdminEmail { get; set; } = "admin@brasky.pe";
    public string AdminPassword { get; set; } = string.Empty;
    public string VendedorUsername { get; set; } = "vendedor";
    public string VendedorEmail { get; set; } = "vendedor@brasky.pe";
    public string VendedorPassword { get; set; } = string.Empty;
}
