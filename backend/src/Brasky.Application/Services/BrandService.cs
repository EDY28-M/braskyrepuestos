using Brasky.Application.Abstractions.Persistence;
using Brasky.Application.Common.Exceptions;
using Brasky.Application.DTOs.Brands;
using Brasky.Application.Mapping;
using Brasky.Domain.Entities;

namespace Brasky.Application.Services;

public sealed class BrandService
{
    private readonly IBrandRepository _brands;
    private readonly IProductRepository _products;
    private readonly IUnitOfWork _unitOfWork;

    public BrandService(
        IBrandRepository brands,
        IProductRepository products,
        IUnitOfWork unitOfWork)
    {
        _brands = brands;
        _products = products;
        _unitOfWork = unitOfWork;
    }

    public async Task<IReadOnlyList<BrandDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var brands = await _brands.GetAllWithProductCountAsync(false, cancellationToken);
        return brands.Select(item => item.Brand.ToDto(item.ProductCount)).ToList();
    }

    public async Task<IReadOnlyList<BrandDto>> GetPublicAsync(CancellationToken cancellationToken = default)
    {
        var brands = await _brands.GetAllWithProductCountAsync(true, cancellationToken);
        return brands
            .Where(item => item.Brand.IsActive && item.ProductCount > 0)
            .Select(item => item.Brand.ToDto(item.ProductCount))
            .ToList();
    }

    public async Task<BrandDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var brand = await _brands.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Marca no encontrada.");
        return brand.ToDto();
    }

    public async Task<BrandDto> CreateAsync(SaveBrandRequest request, CancellationToken cancellationToken = default)
    {
        if (await _brands.NameExistsAsync(request.Nombre.Trim(), null, cancellationToken))
        {
            throw new ValidationException("Ya existe una marca con ese nombre.");
        }

        var brand = new Brand
        {
            Nombre = request.Nombre.Trim(),
            IsActive = request.IsActive ?? true,
            CreatedAt = DateTime.UtcNow
        };

        await _brands.AddAsync(brand, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return brand.ToDto();
    }

    public async Task<BrandDto> UpdateAsync(int id, SaveBrandRequest request, CancellationToken cancellationToken = default)
    {
        var brand = await _brands.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Marca no encontrada.");

        if (await _brands.NameExistsAsync(request.Nombre.Trim(), id, cancellationToken))
        {
            throw new ValidationException("Ya existe una marca con ese nombre.");
        }

        brand.Nombre = request.Nombre.Trim();
        if (request.IsActive.HasValue)
        {
            brand.IsActive = request.IsActive.Value;
        }
        brand.UpdatedAt = DateTime.UtcNow;

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return brand.ToDto();
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var brand = await _brands.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Marca no encontrada.");

        if (await _products.AnyByBrandAsync(id, cancellationToken))
        {
            throw new ConflictException("La marca tiene productos asociados. Reasígnalos antes de eliminarla.");
        }

        _brands.Remove(brand);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAllAsync(CancellationToken cancellationToken = default)
    {
        if (await _products.CountAsync(cancellationToken) > 0)
        {
            throw new ConflictException("Existen productos asociados. Elimina o reasigna los productos antes de borrar las marcas.");
        }

        await _brands.DeleteAllAsync(cancellationToken);
    }
}
