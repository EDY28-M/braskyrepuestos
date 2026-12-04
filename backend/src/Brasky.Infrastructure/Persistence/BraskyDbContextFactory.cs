using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Brasky.Infrastructure.Persistence;

/// <summary>
/// Contexto de diseño para `dotnet ef`. No contiene credenciales reales: en
/// desarrollo y producción la cadena se toma de la variable de entorno
/// ConnectionStrings__DefaultConnection.
/// </summary>
public sealed class BraskyDbContextFactory : IDesignTimeDbContextFactory<BraskyDbContext>
{
    public BraskyDbContext CreateDbContext(string[] args)
    {
        var connectionString =
            Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")
            ?? "Server=127.0.0.1;Port=3306;Database=BraskyDb;Uid=brasky;Pwd=design-time;CharSet=utf8mb4";

        var options = new DbContextOptionsBuilder<BraskyDbContext>()
            .UseMySql(connectionString, new MySqlServerVersion(new Version(8, 0, 36)))
            .Options;

        return new BraskyDbContext(options);
    }
}
