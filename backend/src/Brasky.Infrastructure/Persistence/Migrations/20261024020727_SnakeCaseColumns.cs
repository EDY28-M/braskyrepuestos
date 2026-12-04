using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Brasky.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class SnakeCaseColumns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_products_brands_MarcaId",
                table: "products");

            migrationBuilder.DropForeignKey(
                name: "FK_products_categories_CategoryId",
                table: "products");

            migrationBuilder.DropForeignKey(
                name: "FK_users_roles_RoleId",
                table: "users");

            migrationBuilder.DropPrimaryKey(
                name: "PK_users",
                table: "users");

            migrationBuilder.DropPrimaryKey(
                name: "PK_site_settings",
                table: "site_settings");

            migrationBuilder.DropPrimaryKey(
                name: "PK_roles",
                table: "roles");

            migrationBuilder.DropPrimaryKey(
                name: "PK_products",
                table: "products");

            migrationBuilder.DropPrimaryKey(
                name: "PK_contact_messages",
                table: "contact_messages");

            migrationBuilder.DropPrimaryKey(
                name: "PK_categories",
                table: "categories");

            migrationBuilder.DropPrimaryKey(
                name: "PK_brands",
                table: "brands");

            migrationBuilder.RenameColumn(
                name: "Username",
                table: "users",
                newName: "username");

            migrationBuilder.RenameColumn(
                name: "Email",
                table: "users",
                newName: "email");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "users",
                newName: "id");

            migrationBuilder.RenameColumn(
                name: "UpdatedAt",
                table: "users",
                newName: "updated_at");

            migrationBuilder.RenameColumn(
                name: "RoleId",
                table: "users",
                newName: "role_id");

            migrationBuilder.RenameColumn(
                name: "PasswordResetTokenHash",
                table: "users",
                newName: "password_reset_token_hash");

            migrationBuilder.RenameColumn(
                name: "PasswordResetTokenExpiresAt",
                table: "users",
                newName: "password_reset_token_expires_at");

            migrationBuilder.RenameColumn(
                name: "PasswordHash",
                table: "users",
                newName: "password_hash");

            migrationBuilder.RenameColumn(
                name: "IsActive",
                table: "users",
                newName: "is_active");

            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "users",
                newName: "created_at");

            migrationBuilder.RenameIndex(
                name: "IX_users_Username",
                table: "users",
                newName: "ix_users_username");

            migrationBuilder.RenameIndex(
                name: "IX_users_Email",
                table: "users",
                newName: "ix_users_email");

            migrationBuilder.RenameIndex(
                name: "IX_users_RoleId",
                table: "users",
                newName: "ix_users_role_id");

            migrationBuilder.RenameIndex(
                name: "IX_users_PasswordResetTokenHash",
                table: "users",
                newName: "ix_users_password_reset_token_hash");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "site_settings",
                newName: "id");

            migrationBuilder.RenameColumn(
                name: "UpdatedAt",
                table: "site_settings",
                newName: "updated_at");

            migrationBuilder.RenameColumn(
                name: "ShowcaseShape",
                table: "site_settings",
                newName: "showcase_shape");

            migrationBuilder.RenameColumn(
                name: "LogoUrl",
                table: "site_settings",
                newName: "logo_url");

            migrationBuilder.RenameColumn(
                name: "Name",
                table: "roles",
                newName: "name");

            migrationBuilder.RenameColumn(
                name: "Description",
                table: "roles",
                newName: "description");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "roles",
                newName: "id");

            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "roles",
                newName: "created_at");

            migrationBuilder.RenameIndex(
                name: "IX_roles_Name",
                table: "roles",
                newName: "ix_roles_name");

            migrationBuilder.RenameColumn(
                name: "Producto",
                table: "products",
                newName: "producto");

            migrationBuilder.RenameColumn(
                name: "Imagen4",
                table: "products",
                newName: "imagen4");

            migrationBuilder.RenameColumn(
                name: "Imagen3",
                table: "products",
                newName: "imagen3");

            migrationBuilder.RenameColumn(
                name: "Imagen2",
                table: "products",
                newName: "imagen2");

            migrationBuilder.RenameColumn(
                name: "Descripcion",
                table: "products",
                newName: "descripcion");

            migrationBuilder.RenameColumn(
                name: "Codigo",
                table: "products",
                newName: "codigo");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "products",
                newName: "id");

            migrationBuilder.RenameColumn(
                name: "UpdatedAt",
                table: "products",
                newName: "updated_at");

            migrationBuilder.RenameColumn(
                name: "MarcaId",
                table: "products",
                newName: "marca_id");

            migrationBuilder.RenameColumn(
                name: "IsFeatured",
                table: "products",
                newName: "is_featured");

            migrationBuilder.RenameColumn(
                name: "IsActive",
                table: "products",
                newName: "is_active");

            migrationBuilder.RenameColumn(
                name: "ImagenPrincipal",
                table: "products",
                newName: "imagen_principal");

            migrationBuilder.RenameColumn(
                name: "FichaTecnica",
                table: "products",
                newName: "ficha_tecnica");

            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "products",
                newName: "created_at");

            migrationBuilder.RenameColumn(
                name: "CodigoComer",
                table: "products",
                newName: "codigo_comer");

            migrationBuilder.RenameColumn(
                name: "CategoryId",
                table: "products",
                newName: "category_id");

            migrationBuilder.RenameIndex(
                name: "IX_products_Codigo",
                table: "products",
                newName: "ix_products_codigo");

            migrationBuilder.RenameIndex(
                name: "IX_products_MarcaId",
                table: "products",
                newName: "ix_products_marca_id");

            migrationBuilder.RenameIndex(
                name: "IX_products_IsActive_IsFeatured",
                table: "products",
                newName: "ix_products_is_active_is_featured");

            migrationBuilder.RenameIndex(
                name: "IX_products_CodigoComer",
                table: "products",
                newName: "ix_products_codigo_comer");

            migrationBuilder.RenameIndex(
                name: "IX_products_CategoryId",
                table: "products",
                newName: "ix_products_category_id");

            migrationBuilder.RenameColumn(
                name: "Subject",
                table: "contact_messages",
                newName: "subject");

            migrationBuilder.RenameColumn(
                name: "Phone",
                table: "contact_messages",
                newName: "phone");

            migrationBuilder.RenameColumn(
                name: "Name",
                table: "contact_messages",
                newName: "name");

            migrationBuilder.RenameColumn(
                name: "Message",
                table: "contact_messages",
                newName: "message");

            migrationBuilder.RenameColumn(
                name: "Email",
                table: "contact_messages",
                newName: "email");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "contact_messages",
                newName: "id");

            migrationBuilder.RenameColumn(
                name: "IsRead",
                table: "contact_messages",
                newName: "is_read");

            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "contact_messages",
                newName: "created_at");

            migrationBuilder.RenameIndex(
                name: "IX_contact_messages_CreatedAt",
                table: "contact_messages",
                newName: "ix_contact_messages_created_at");

            migrationBuilder.RenameColumn(
                name: "Name",
                table: "categories",
                newName: "name");

            migrationBuilder.RenameColumn(
                name: "Description",
                table: "categories",
                newName: "description");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "categories",
                newName: "id");

            migrationBuilder.RenameColumn(
                name: "UpdatedAt",
                table: "categories",
                newName: "updated_at");

            migrationBuilder.RenameColumn(
                name: "OverlayImageUrl",
                table: "categories",
                newName: "overlay_image_url");

            migrationBuilder.RenameColumn(
                name: "IsActive",
                table: "categories",
                newName: "is_active");

            migrationBuilder.RenameColumn(
                name: "ImageUrl",
                table: "categories",
                newName: "image_url");

            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "categories",
                newName: "created_at");

            migrationBuilder.RenameIndex(
                name: "IX_categories_Name",
                table: "categories",
                newName: "ix_categories_name");

            migrationBuilder.RenameColumn(
                name: "Nombre",
                table: "brands",
                newName: "nombre");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "brands",
                newName: "id");

            migrationBuilder.RenameColumn(
                name: "UpdatedAt",
                table: "brands",
                newName: "updated_at");

            migrationBuilder.RenameColumn(
                name: "IsActive",
                table: "brands",
                newName: "is_active");

            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "brands",
                newName: "created_at");

            migrationBuilder.RenameIndex(
                name: "IX_brands_Nombre",
                table: "brands",
                newName: "ix_brands_nombre");

            migrationBuilder.AddPrimaryKey(
                name: "pk_users",
                table: "users",
                column: "id");

            migrationBuilder.AddPrimaryKey(
                name: "pk_site_settings",
                table: "site_settings",
                column: "id");

            migrationBuilder.AddPrimaryKey(
                name: "pk_roles",
                table: "roles",
                column: "id");

            migrationBuilder.AddPrimaryKey(
                name: "pk_products",
                table: "products",
                column: "id");

            migrationBuilder.AddPrimaryKey(
                name: "pk_contact_messages",
                table: "contact_messages",
                column: "id");

            migrationBuilder.AddPrimaryKey(
                name: "pk_categories",
                table: "categories",
                column: "id");

            migrationBuilder.AddPrimaryKey(
                name: "pk_brands",
                table: "brands",
                column: "id");

            migrationBuilder.AddForeignKey(
                name: "fk_products_brands_marca_id",
                table: "products",
                column: "marca_id",
                principalTable: "brands",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "fk_products_categories_category_id",
                table: "products",
                column: "category_id",
                principalTable: "categories",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "fk_users_roles_role_id",
                table: "users",
                column: "role_id",
                principalTable: "roles",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_products_brands_marca_id",
                table: "products");

            migrationBuilder.DropForeignKey(
                name: "fk_products_categories_category_id",
                table: "products");

            migrationBuilder.DropForeignKey(
                name: "fk_users_roles_role_id",
                table: "users");

            migrationBuilder.DropPrimaryKey(
                name: "pk_users",
                table: "users");

            migrationBuilder.DropPrimaryKey(
                name: "pk_site_settings",
                table: "site_settings");

            migrationBuilder.DropPrimaryKey(
                name: "pk_roles",
                table: "roles");

            migrationBuilder.DropPrimaryKey(
                name: "pk_products",
                table: "products");

            migrationBuilder.DropPrimaryKey(
                name: "pk_contact_messages",
                table: "contact_messages");

            migrationBuilder.DropPrimaryKey(
                name: "pk_categories",
                table: "categories");

            migrationBuilder.DropPrimaryKey(
                name: "pk_brands",
                table: "brands");

            migrationBuilder.RenameColumn(
                name: "username",
                table: "users",
                newName: "Username");

            migrationBuilder.RenameColumn(
                name: "email",
                table: "users",
                newName: "Email");

            migrationBuilder.RenameColumn(
                name: "id",
                table: "users",
                newName: "Id");

            migrationBuilder.RenameColumn(
                name: "updated_at",
                table: "users",
                newName: "UpdatedAt");

            migrationBuilder.RenameColumn(
                name: "role_id",
                table: "users",
                newName: "RoleId");

            migrationBuilder.RenameColumn(
                name: "password_reset_token_hash",
                table: "users",
                newName: "PasswordResetTokenHash");

            migrationBuilder.RenameColumn(
                name: "password_reset_token_expires_at",
                table: "users",
                newName: "PasswordResetTokenExpiresAt");

            migrationBuilder.RenameColumn(
                name: "password_hash",
                table: "users",
                newName: "PasswordHash");

            migrationBuilder.RenameColumn(
                name: "is_active",
                table: "users",
                newName: "IsActive");

            migrationBuilder.RenameColumn(
                name: "created_at",
                table: "users",
                newName: "CreatedAt");

            migrationBuilder.RenameIndex(
                name: "ix_users_username",
                table: "users",
                newName: "IX_users_Username");

            migrationBuilder.RenameIndex(
                name: "ix_users_email",
                table: "users",
                newName: "IX_users_Email");

            migrationBuilder.RenameIndex(
                name: "ix_users_role_id",
                table: "users",
                newName: "IX_users_RoleId");

            migrationBuilder.RenameIndex(
                name: "ix_users_password_reset_token_hash",
                table: "users",
                newName: "IX_users_PasswordResetTokenHash");

            migrationBuilder.RenameColumn(
                name: "id",
                table: "site_settings",
                newName: "Id");

            migrationBuilder.RenameColumn(
                name: "updated_at",
                table: "site_settings",
                newName: "UpdatedAt");

            migrationBuilder.RenameColumn(
                name: "showcase_shape",
                table: "site_settings",
                newName: "ShowcaseShape");

            migrationBuilder.RenameColumn(
                name: "logo_url",
                table: "site_settings",
                newName: "LogoUrl");

            migrationBuilder.RenameColumn(
                name: "name",
                table: "roles",
                newName: "Name");

            migrationBuilder.RenameColumn(
                name: "description",
                table: "roles",
                newName: "Description");

            migrationBuilder.RenameColumn(
                name: "id",
                table: "roles",
                newName: "Id");

            migrationBuilder.RenameColumn(
                name: "created_at",
                table: "roles",
                newName: "CreatedAt");

            migrationBuilder.RenameIndex(
                name: "ix_roles_name",
                table: "roles",
                newName: "IX_roles_Name");

            migrationBuilder.RenameColumn(
                name: "producto",
                table: "products",
                newName: "Producto");

            migrationBuilder.RenameColumn(
                name: "imagen4",
                table: "products",
                newName: "Imagen4");

            migrationBuilder.RenameColumn(
                name: "imagen3",
                table: "products",
                newName: "Imagen3");

            migrationBuilder.RenameColumn(
                name: "imagen2",
                table: "products",
                newName: "Imagen2");

            migrationBuilder.RenameColumn(
                name: "descripcion",
                table: "products",
                newName: "Descripcion");

            migrationBuilder.RenameColumn(
                name: "codigo",
                table: "products",
                newName: "Codigo");

            migrationBuilder.RenameColumn(
                name: "id",
                table: "products",
                newName: "Id");

            migrationBuilder.RenameColumn(
                name: "updated_at",
                table: "products",
                newName: "UpdatedAt");

            migrationBuilder.RenameColumn(
                name: "marca_id",
                table: "products",
                newName: "MarcaId");

            migrationBuilder.RenameColumn(
                name: "is_featured",
                table: "products",
                newName: "IsFeatured");

            migrationBuilder.RenameColumn(
                name: "is_active",
                table: "products",
                newName: "IsActive");

            migrationBuilder.RenameColumn(
                name: "imagen_principal",
                table: "products",
                newName: "ImagenPrincipal");

            migrationBuilder.RenameColumn(
                name: "ficha_tecnica",
                table: "products",
                newName: "FichaTecnica");

            migrationBuilder.RenameColumn(
                name: "created_at",
                table: "products",
                newName: "CreatedAt");

            migrationBuilder.RenameColumn(
                name: "codigo_comer",
                table: "products",
                newName: "CodigoComer");

            migrationBuilder.RenameColumn(
                name: "category_id",
                table: "products",
                newName: "CategoryId");

            migrationBuilder.RenameIndex(
                name: "ix_products_codigo",
                table: "products",
                newName: "IX_products_Codigo");

            migrationBuilder.RenameIndex(
                name: "ix_products_marca_id",
                table: "products",
                newName: "IX_products_MarcaId");

            migrationBuilder.RenameIndex(
                name: "ix_products_is_active_is_featured",
                table: "products",
                newName: "IX_products_IsActive_IsFeatured");

            migrationBuilder.RenameIndex(
                name: "ix_products_codigo_comer",
                table: "products",
                newName: "IX_products_CodigoComer");

            migrationBuilder.RenameIndex(
                name: "ix_products_category_id",
                table: "products",
                newName: "IX_products_CategoryId");

            migrationBuilder.RenameColumn(
                name: "subject",
                table: "contact_messages",
                newName: "Subject");

            migrationBuilder.RenameColumn(
                name: "phone",
                table: "contact_messages",
                newName: "Phone");

            migrationBuilder.RenameColumn(
                name: "name",
                table: "contact_messages",
                newName: "Name");

            migrationBuilder.RenameColumn(
                name: "message",
                table: "contact_messages",
                newName: "Message");

            migrationBuilder.RenameColumn(
                name: "email",
                table: "contact_messages",
                newName: "Email");

            migrationBuilder.RenameColumn(
                name: "id",
                table: "contact_messages",
                newName: "Id");

            migrationBuilder.RenameColumn(
                name: "is_read",
                table: "contact_messages",
                newName: "IsRead");

            migrationBuilder.RenameColumn(
                name: "created_at",
                table: "contact_messages",
                newName: "CreatedAt");

            migrationBuilder.RenameIndex(
                name: "ix_contact_messages_created_at",
                table: "contact_messages",
                newName: "IX_contact_messages_CreatedAt");

            migrationBuilder.RenameColumn(
                name: "name",
                table: "categories",
                newName: "Name");

            migrationBuilder.RenameColumn(
                name: "description",
                table: "categories",
                newName: "Description");

            migrationBuilder.RenameColumn(
                name: "id",
                table: "categories",
                newName: "Id");

            migrationBuilder.RenameColumn(
                name: "updated_at",
                table: "categories",
                newName: "UpdatedAt");

            migrationBuilder.RenameColumn(
                name: "overlay_image_url",
                table: "categories",
                newName: "OverlayImageUrl");

            migrationBuilder.RenameColumn(
                name: "is_active",
                table: "categories",
                newName: "IsActive");

            migrationBuilder.RenameColumn(
                name: "image_url",
                table: "categories",
                newName: "ImageUrl");

            migrationBuilder.RenameColumn(
                name: "created_at",
                table: "categories",
                newName: "CreatedAt");

            migrationBuilder.RenameIndex(
                name: "ix_categories_name",
                table: "categories",
                newName: "IX_categories_Name");

            migrationBuilder.RenameColumn(
                name: "nombre",
                table: "brands",
                newName: "Nombre");

            migrationBuilder.RenameColumn(
                name: "id",
                table: "brands",
                newName: "Id");

            migrationBuilder.RenameColumn(
                name: "updated_at",
                table: "brands",
                newName: "UpdatedAt");

            migrationBuilder.RenameColumn(
                name: "is_active",
                table: "brands",
                newName: "IsActive");

            migrationBuilder.RenameColumn(
                name: "created_at",
                table: "brands",
                newName: "CreatedAt");

            migrationBuilder.RenameIndex(
                name: "ix_brands_nombre",
                table: "brands",
                newName: "IX_brands_Nombre");

            migrationBuilder.AddPrimaryKey(
                name: "PK_users",
                table: "users",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_site_settings",
                table: "site_settings",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_roles",
                table: "roles",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_products",
                table: "products",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_contact_messages",
                table: "contact_messages",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_categories",
                table: "categories",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_brands",
                table: "brands",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_products_brands_MarcaId",
                table: "products",
                column: "MarcaId",
                principalTable: "brands",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_products_categories_CategoryId",
                table: "products",
                column: "CategoryId",
                principalTable: "categories",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_users_roles_RoleId",
                table: "users",
                column: "RoleId",
                principalTable: "roles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
