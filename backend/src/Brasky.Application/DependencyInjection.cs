using Brasky.Application.Services;
using Microsoft.Extensions.DependencyInjection;

namespace Brasky.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<AuthService>();
        services.AddScoped<ProductService>();
        services.AddScoped<CategoryService>();
        services.AddScoped<BrandService>();
        services.AddScoped<UserService>();
        services.AddScoped<SiteSettingsService>();
        services.AddScoped<ContactService>();

        return services;
    }
}
