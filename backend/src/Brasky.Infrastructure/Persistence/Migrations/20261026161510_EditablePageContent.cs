using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Brasky.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class EditablePageContent : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "page_content_json",
                table: "site_settings",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "page_content_json",
                table: "site_settings");
        }
    }
}
