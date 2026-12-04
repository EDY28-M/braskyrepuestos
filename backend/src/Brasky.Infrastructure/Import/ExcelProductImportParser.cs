using System.Data;
using System.Text;
using System.Text.Json;
using Brasky.Application.Abstractions.Import;
using Brasky.Application.Common.Exceptions;
using ExcelDataReader;

namespace Brasky.Infrastructure.Import;

/// <summary>
/// Lee la primera hoja del Excel de productos y la normaliza a un diccionario
/// con las claves que consume la capa de aplicación. El mapeo de columnas llega
/// desde el frontend; si no existe, se deduce por los encabezados.
/// </summary>
public sealed class ExcelProductImportParser : IProductImportParser
{
    private static readonly Dictionary<string, string> FieldAliases = new(StringComparer.OrdinalIgnoreCase)
    {
        ["codigo"] = "codigo",
        ["codigoComercial"] = "codigoComer",
        ["codigoComer"] = "codigoComer",
        ["producto"] = "producto",
        ["marca"] = "marcaNombre",
        ["marcaNombre"] = "marcaNombre",
        ["categoria"] = "categoriaNombre",
        ["categoriaNombre"] = "categoriaNombre",
        ["descripcion"] = "descripcion",
        ["fichaTecnica"] = "fichaTecnica",
        ["imagenPrincipal"] = "imagenPrincipal",
        ["imagen2"] = "imagen2",
        ["imagen3"] = "imagen3",
        ["imagen4"] = "imagen4",
        ["activo"] = "isActive",
        ["destacado"] = "isFeatured"
    };

    private static readonly (string Field, string[] Keywords)[] AutoMapRules =
    {
        ("codigoComercial", new[] { "comercial", "comer", "commercial", "cod comercial" }),
        ("codigo", new[] { "codigo", "code", "sku", "id" }),
        ("marca", new[] { "marca", "brand" }),
        ("categoria", new[] { "categoria", "category", "tipo", "type" }),
        ("producto", new[] { "producto", "product", "nombre", "name" }),
        ("descripcion", new[] { "descripcion", "detalle" }),
        ("fichaTecnica", new[] { "ficha tecnica", "especificaciones", "specs" }),
        ("imagenPrincipal", new[] { "imagen principal", "imagenprincipal", "imagen1", "imagen 1", "foto principal" }),
        ("imagen2", new[] { "imagen2", "imagen 2" }),
        ("imagen3", new[] { "imagen3", "imagen 3" }),
        ("imagen4", new[] { "imagen4", "imagen 4" }),
        ("activo", new[] { "activo", "active", "estado" }),
        ("destacado", new[] { "destacado", "featured" })
    };

    static ExcelProductImportParser()
    {
        Encoding.RegisterProvider(CodePagesEncodingProvider.Instance);
    }

    public async Task<IReadOnlyList<IReadOnlyDictionary<string, string>>> ParseAsync(
        Stream stream,
        string? mappingJson,
        CancellationToken cancellationToken = default)
    {
        if (stream is null || !stream.CanRead)
        {
            throw new ValidationException("No se pudo leer el archivo de productos.");
        }

        DataSet dataSet;
        try
        {
            using var reader = ExcelReaderFactory.CreateReader(stream, new ExcelReaderConfiguration
            {
                FallbackEncoding = Encoding.GetEncoding(1252)
            });

            dataSet = reader.AsDataSet(new ExcelDataSetConfiguration
            {
                ConfigureDataTable = _ => new ExcelDataTableConfiguration { UseHeaderRow = true }
            });
        }
        catch (Exception exception)
        {
            throw new ValidationException($"El archivo no es un Excel válido: {exception.Message}");
        }

        if (dataSet.Tables.Count == 0 || dataSet.Tables[0].Columns.Count == 0)
        {
            throw new ValidationException("El archivo no contiene hojas con columnas.");
        }

        var table = dataSet.Tables[0];
        var headers = table.Columns
            .Cast<DataColumn>()
            .Select(column => column.ColumnName.Trim())
            .ToList();

        var mapping = BuildMapping(mappingJson, headers);
        var resolved = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        foreach (var (field, column) in mapping)
        {
            if (FieldAliases.TryGetValue(field, out var canonical) &&
                headers.Contains(column, StringComparer.OrdinalIgnoreCase))
            {
                resolved[canonical] = column;
            }
        }

        if (new[] { "codigo", "codigoComer", "producto", "marcaNombre", "categoriaNombre" }.Any(field => !resolved.ContainsKey(field)))
        {
            throw new ValidationException(
                "Completa el mapeo de código, código comercial, producto, marca y categoría.");
        }

        var rows = new List<IReadOnlyDictionary<string, string>>();
        foreach (DataRow row in table.Rows)
        {
            cancellationToken.ThrowIfCancellationRequested();

            var values = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
            foreach (var (canonical, column) in resolved)
            {
                values[canonical] = Convert.ToString(row[column])?.Trim() ?? string.Empty;
            }

            if (values.Values.Any(value => !string.IsNullOrWhiteSpace(value)))
            {
                rows.Add(values);
            }
        }

        return rows;
    }

    private static Dictionary<string, string> BuildMapping(string? mappingJson, IReadOnlyList<string> headers)
    {
        if (!string.IsNullOrWhiteSpace(mappingJson))
        {
            try
            {
                var provided = JsonSerializer.Deserialize<Dictionary<string, string>>(mappingJson);
                if (provided is { Count: > 0 })
                {
                    return new Dictionary<string, string>(provided, StringComparer.OrdinalIgnoreCase);
                }
            }
            catch (JsonException)
            {
                throw new ValidationException("El mapeo de columnas no tiene un formato válido.");
            }
        }

        var mapping = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        var used = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var (field, keywords) in AutoMapRules)
        {
            var available = headers.Where(header => !used.Contains(header)).ToList();
            var header = available.FirstOrDefault(candidate => keywords.Contains(Normalize(candidate)))
                ?? available.FirstOrDefault(candidate => keywords.Any(keyword =>
                    Normalize(candidate).Contains(keyword, StringComparison.Ordinal) && (keyword != "id" || Normalize(candidate) == "id")));
            if (header is null) continue;
            mapping[field] = header;
            used.Add(header);
        }

        return mapping;
    }

    private static string Normalize(string value) =>
        value.Trim().ToLowerInvariant()
            .Replace('á', 'a')
            .Replace('é', 'e')
            .Replace('í', 'i')
            .Replace('ó', 'o')
            .Replace('ú', 'u');
}
