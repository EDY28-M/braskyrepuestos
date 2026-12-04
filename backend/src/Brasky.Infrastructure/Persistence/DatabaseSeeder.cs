using System.Text.Json;
using Brasky.Application.Abstractions.Security;
using Brasky.Domain.Constants;
using Brasky.Domain.Entities;
using Brasky.Infrastructure.Settings;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Brasky.Infrastructure.Persistence;

public static class DatabaseSeeder
{
    private static readonly string[] Images =
    {
        "/images/parts-finder-piston.jpg",
        "/images/parts-finder-hardware.jpg",
        "/images/parts-finder-tools.jpg",
        "/images/parts-finder-wrench.jpg"
    };

    private static readonly string[] CategoryNames =
    {
        "Motor", "Sistema de frenos", "Suspensión", "Transmisión", "Sistema eléctrico"
    };

    private static readonly string[] BrandNames =
    {
        "Hyundai", "Toyota", "Isuzu", "JAC", "Foton", "Nissan"
    };

    private static readonly string[] ProductNames =
    {
        "Filtro de aceite", "Pastillas de freno", "Amortiguador delantero",
        "Kit de embrague", "Alternador", "Empaque de culata", "Disco de freno",
        "Terminal de dirección", "Rodamiento de caja", "Motor de arranque",
        "Filtro de combustible", "Cilindro de freno", "Buje de suspensión",
        "Cruceta de cardán", "Sensor de temperatura", "Anillo de pistón",
        "Bomba de agua", "Correa de distribución"
    };

    public static async Task SeedAsync(
        BraskyDbContext db,
        IPasswordHasher passwordHasher,
        SeedOptions seed,
        ILogger logger,
        CancellationToken cancellationToken = default)
    {
        await db.Database.MigrateAsync(cancellationToken);

        if (!await db.Roles.AnyAsync(cancellationToken))
        {
            db.Roles.AddRange(
                new Role
                {
                    Name = RoleNames.Administrador,
                    Description = "Acceso completo al catálogo, al equipo y a la configuración.",
                    CreatedAt = DateTime.UtcNow
                },
                new Role
                {
                    Name = RoleNames.Vendedor,
                    Description = "Consulta del catálogo y de los productos disponibles.",
                    CreatedAt = DateTime.UtcNow
                });
            await db.SaveChangesAsync(cancellationToken);
            logger.LogInformation("Roles iniciales creados.");
        }

        if (!await db.Users.AnyAsync(cancellationToken))
        {
            if (string.IsNullOrWhiteSpace(seed.AdminPassword) || string.IsNullOrWhiteSpace(seed.VendedorPassword))
            {
                throw new InvalidOperationException(
                    "Configura Seed:AdminPassword y Seed:VendedorPassword antes del primer arranque.");
            }

            var roles = await db.Roles.ToDictionaryAsync(role => role.Name, cancellationToken);
            db.Users.AddRange(
                new User
                {
                    Username = seed.AdminUsername,
                    Email = seed.AdminEmail,
                    PasswordHash = passwordHasher.Hash(seed.AdminPassword),
                    RoleId = roles[RoleNames.Administrador].Id,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                },
                new User
                {
                    Username = seed.VendedorUsername,
                    Email = seed.VendedorEmail,
                    PasswordHash = passwordHasher.Hash(seed.VendedorPassword),
                    RoleId = roles[RoleNames.Vendedor].Id,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                });
            await db.SaveChangesAsync(cancellationToken);
            logger.LogInformation("Usuarios iniciales creados: {Admin} y {Vendedor}.", seed.AdminUsername, seed.VendedorUsername);
        }

        if (!await db.Categories.AnyAsync(cancellationToken))
        {
            db.Categories.AddRange(CategoryNames.Select((name, index) => new Category
            {
                Name = name,
                Description = $"Repuestos y componentes de {name.ToLowerInvariant()}.",
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMinutes(index)
            }));
            await db.SaveChangesAsync(cancellationToken);
            logger.LogInformation("Categorías iniciales creadas.");
        }

        if (!await db.Brands.AnyAsync(cancellationToken))
        {
            db.Brands.AddRange(BrandNames.Select((name, index) => new Brand
            {
                Nombre = name,
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMinutes(index)
            }));
            await db.SaveChangesAsync(cancellationToken);
            logger.LogInformation("Marcas iniciales creadas.");
        }

        if (!await db.Products.AnyAsync(cancellationToken))
        {
            var categories = await db.Categories.OrderBy(category => category.Id).ToListAsync(cancellationToken);
            var brands = await db.Brands.OrderBy(brand => brand.Id).ToListAsync(cancellationToken);

            var products = ProductNames.Select((name, index) =>
            {
                var image = Images[index % Images.Length];
                return new Product
                {
                    Codigo = $"BK-{index + 1:00000}",
                    CodigoComer = $"RP-{1001 + index}",
                    Producto = name,
                    Descripcion = $"{name} para transporte liviano y pesado.",
                    FichaTecnica = JsonSerializer.Serialize(new[]
                    {
                        new { label = "Aplicación", value = "Transporte liviano y pesado" },
                        new { label = "Material", value = "Consultar ficha del fabricante" },
                        new { label = "Garantía", value = "Según fabricante" }
                    }),
                    ImagenPrincipal = image,
                    Category = categories[index % categories.Count],
                    Marca = brands[index % brands.Count],
                    IsActive = index % 5 != 3,
                    IsFeatured = index < 4,
                    CreatedAt = DateTime.UtcNow.AddHours(-index)
                };
            }).ToList();

            db.Products.AddRange(products);
            await db.SaveChangesAsync(cancellationToken);
            logger.LogInformation("Catálogo inicial creado con {Count} productos.", products.Count);
        }

        if (!await db.SiteSettings.AnyAsync(cancellationToken))
        {
            db.SiteSettings.Add(new SiteSetting
            {
                LogoUrl = "/brand/braksy-original.png",
                ShowcaseShape = "plate",
                UpdatedAt = DateTime.UtcNow
            });
            await db.SaveChangesAsync(cancellationToken);
        }
    }
}
