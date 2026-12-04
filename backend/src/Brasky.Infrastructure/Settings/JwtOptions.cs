namespace Brasky.Infrastructure.Settings;

public sealed class JwtOptions
{
    public const string SectionName = "Jwt";

    public string Key { get; set; } = string.Empty;
    public string Issuer { get; set; } = "BraskyAPI";
    public string Audience { get; set; } = "BraskyClient";
    public int ExpirationHours { get; set; } = 8;
}
