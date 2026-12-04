using System.Text.RegularExpressions;
using Brasky.Application.Common.Exceptions;

namespace Brasky.Api.Services;

public sealed class SiteImageStore
{
    private readonly string _directory;
    public SiteImageStore(IConfiguration configuration, IWebHostEnvironment environment)
    {
        _directory = configuration["SiteImages:Path"] ?? (environment.IsProduction()
            ? "/var/lib/brasky/site-images"
            : Path.Combine(environment.ContentRootPath, "App_Data", "site-images"));
    }

    public async Task<string> SaveAsync(IFormFile file, CancellationToken cancellationToken)
    {
        if (file.Length is < 12 or > 8 * 1024 * 1024)
            throw new ValidationException("La imagen debe pesar como máximo 8 MB.");
        await using var input = file.OpenReadStream();
        var header = new byte[12];
        await input.ReadExactlyAsync(header, cancellationToken);
        var extension = header.AsSpan(0, 8).SequenceEqual(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 }) ? "png"
            : header[0] == 255 && header[1] == 216 && header[2] == 255 ? "jpg"
            : header.AsSpan(0, 4).SequenceEqual("RIFF"u8) && header.AsSpan(8, 4).SequenceEqual("WEBP"u8) ? "webp"
            : throw new ValidationException("Sube una imagen PNG, JPG o WebP válida.");
        Directory.CreateDirectory(_directory);
        var filename = $"{Guid.NewGuid():N}.{extension}";
        var path = Path.Combine(_directory, filename);
        try
        {
            await using var output = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.None);
            await output.WriteAsync(header, cancellationToken);
            await input.CopyToAsync(output, cancellationToken);
        }
        catch { File.Delete(path); throw; }
        return $"/api/site-settings/images/{filename}";
    }

    public (string Path, string ContentType)? Find(string filename)
    {
        if (!Regex.IsMatch(filename, @"^[a-f0-9]{32}\.(png|jpg|webp)$")) return null;
        var path = Path.Combine(_directory, filename);
        if (!File.Exists(path)) return null;
        return (path, Path.GetExtension(filename) switch { ".png" => "image/png", ".jpg" => "image/jpeg", _ => "image/webp" });
    }
}
