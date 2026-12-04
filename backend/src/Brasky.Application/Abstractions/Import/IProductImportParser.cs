namespace Brasky.Application.Abstractions.Import;

public interface IProductImportParser
{
    Task<IReadOnlyList<IReadOnlyDictionary<string, string>>> ParseAsync(
        Stream stream,
        string? mappingJson,
        CancellationToken cancellationToken = default);
}
