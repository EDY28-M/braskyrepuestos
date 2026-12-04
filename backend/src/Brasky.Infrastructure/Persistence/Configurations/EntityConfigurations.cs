using Brasky.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Brasky.Infrastructure.Persistence.Configurations;

public sealed class RoleConfiguration : IEntityTypeConfiguration<Role>
{
    public void Configure(EntityTypeBuilder<Role> builder)
    {
        builder.ToTable("roles");
        builder.HasKey(role => role.Id);
        builder.Property(role => role.Name).HasMaxLength(40).IsRequired();
        builder.Property(role => role.Description).HasMaxLength(200).IsRequired();
        builder.Property(role => role.CreatedAt).IsRequired();
        builder.HasIndex(role => role.Name).IsUnique();
    }
}

public sealed class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable("users");
        builder.HasKey(user => user.Id);
        builder.Property(user => user.Username).HasMaxLength(60).IsRequired();
        builder.Property(user => user.Email).HasMaxLength(180).IsRequired();
        builder.Property(user => user.PasswordHash).HasMaxLength(120).IsRequired();
        builder.Property(user => user.PasswordResetTokenHash).HasMaxLength(80);
        builder.Property(user => user.CreatedAt).IsRequired();
        builder.HasIndex(user => user.Username).IsUnique();
        builder.HasIndex(user => user.Email).IsUnique();
        builder.HasIndex(user => user.PasswordResetTokenHash);
        builder.HasOne(user => user.Role)
            .WithMany(role => role.Users)
            .HasForeignKey(user => user.RoleId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public sealed class CategoryConfiguration : IEntityTypeConfiguration<Category>
{
    public void Configure(EntityTypeBuilder<Category> builder)
    {
        builder.ToTable("categories");
        builder.HasKey(category => category.Id);
        builder.Property(category => category.Name).HasMaxLength(120).IsRequired();
        builder.Property(category => category.Description).HasMaxLength(500).IsRequired();
        builder.Property(category => category.ImageUrl).HasMaxLength(2000);
        builder.Property(category => category.OverlayImageUrl).HasMaxLength(2000);
        builder.Property(category => category.DisplayOrder).HasDefaultValue(0);
        builder.Property(category => category.CreatedAt).IsRequired();
        builder.HasIndex(category => category.Name).IsUnique();
    }
}

public sealed class BrandConfiguration : IEntityTypeConfiguration<Brand>
{
    public void Configure(EntityTypeBuilder<Brand> builder)
    {
        builder.ToTable("brands");
        builder.HasKey(brand => brand.Id);
        builder.Property(brand => brand.Nombre).HasMaxLength(120).IsRequired();
        builder.Property(brand => brand.CreatedAt).IsRequired();
        builder.HasIndex(brand => brand.Nombre).IsUnique();
    }
}

public sealed class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.ToTable("products");
        builder.HasKey(product => product.Id);
        builder.Property(product => product.Codigo).HasMaxLength(60).IsRequired();
        builder.Property(product => product.CodigoComer).HasMaxLength(60).IsRequired();
        builder.Property(product => product.Producto).HasMaxLength(220).IsRequired();
        builder.Property(product => product.Descripcion).HasMaxLength(5000);
        builder.Property(product => product.FichaTecnica).HasColumnType("longtext");
        builder.Property(product => product.ImagenPrincipal).HasMaxLength(2000);
        builder.Property(product => product.Imagen2).HasMaxLength(2000);
        builder.Property(product => product.Imagen3).HasMaxLength(2000);
        builder.Property(product => product.Imagen4).HasMaxLength(2000);
        builder.Property(product => product.CreatedAt).IsRequired();

        builder.HasIndex(product => product.Codigo).IsUnique();
        builder.HasIndex(product => product.CodigoComer).IsUnique();
        builder.HasIndex(product => new { product.IsActive, product.IsFeatured });
        builder.HasIndex(product => product.CategoryId);
        builder.HasIndex(product => product.MarcaId);

        builder.HasOne(product => product.Category)
            .WithMany(category => category.Products)
            .HasForeignKey(product => product.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(product => product.Marca)
            .WithMany(brand => brand.Products)
            .HasForeignKey(product => product.MarcaId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public sealed class SiteSettingConfiguration : IEntityTypeConfiguration<SiteSetting>
{
    public void Configure(EntityTypeBuilder<SiteSetting> builder)
    {
        builder.ToTable("site_settings");
        builder.HasKey(setting => setting.Id);
        builder.Property(setting => setting.LogoUrl).HasMaxLength(2000);
        builder.Property(setting => setting.ShowcaseShape).HasMaxLength(40);
        builder.Property(setting => setting.PageContentJson).HasColumnType("longtext");
        builder.Property(setting => setting.UpdatedAt).IsRequired();
    }
}

public sealed class ContactMessageConfiguration : IEntityTypeConfiguration<ContactMessage>
{
    public void Configure(EntityTypeBuilder<ContactMessage> builder)
    {
        builder.ToTable("contact_messages");
        builder.HasKey(message => message.Id);
        builder.Property(message => message.Name).HasMaxLength(140).IsRequired();
        builder.Property(message => message.Email).HasMaxLength(180).IsRequired();
        builder.Property(message => message.Phone).HasMaxLength(40);
        builder.Property(message => message.Subject).HasMaxLength(180);
        builder.Property(message => message.Message).HasMaxLength(4000).IsRequired();
        builder.Property(message => message.CreatedAt).IsRequired();
        builder.HasIndex(message => message.CreatedAt);
    }
}
