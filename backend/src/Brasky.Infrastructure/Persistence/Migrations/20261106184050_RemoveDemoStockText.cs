using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Brasky.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class RemoveDemoStockText : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("UPDATE products SET descripcion = TRIM(REPLACE(descripcion, 'Stock de demostración de BRAKSY.', '')) WHERE descripcion LIKE '%Stock de demostración de BRAKSY.%';");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // El texto de demostración eliminado no se vuelve a insertar.
        }
    }
}
