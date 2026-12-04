using Brasky.Application.Abstractions.Persistence;
using Brasky.Application.Common.Exceptions;
using Brasky.Application.DTOs.Categories;
using Brasky.Application.Mapping;
using Brasky.Domain.Entities;

namespace Brasky.Application.Services;

public sealed class CategoryService
{
    private readonly ICategoryRepository _categories;
    private readonly IProductRepository _products;
    private readonly IUnitOfWork _unitOfWork;

    public CategoryService(
        ICategoryRepository categories,
        IProductRepository products,
        IUnitOfWork unitOfWork)
    {
        _categories = categories;
        _products = products;
        _unitOfWork = unitOfWork;
    }

    public async Task<IReadOnlyList<CategoryDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var categories = await _categories.GetAllWithProductCountAsync(false, cancellationToken);
        return categories
            .Select(item => item.Category.ToDto(item.ProductCount))
            .ToList();
    }

    public async Task<IReadOnlyList<CategoryDto>> GetPublicAsync(CancellationToken cancellationToken = default)
    {
        var categories = await _categories.GetAllWithProductCountAsync(true, cancellationToken);
        return categories
            .Where(item => item.Category.IsActive)
            .Select(item => item.Category.ToDto(item.ProductCount))
            .ToList();
    }

    public async Task<CategoryDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var category = await _categories.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Categoría no encontrada.");
        return category.ToDto();
    }

    public async Task<IReadOnlyList<CategoryDto>> ReorderAsync(ReorderCategoriesRequest request, CancellationToken cancellationToken = default)
    {
        var categories = await _categories.GetAllForUpdateAsync(cancellationToken);
        var ids = request.CategoryIds;
        if (ids is null || ids.Count != categories.Count || ids.Distinct().Count() != ids.Count ||
            ids.Except(categories.Select(category => category.Id)).Any())
        {
            throw new ValidationException("La lista de categorías cambió. Recarga la página e inténtalo de nuevo.");
        }
        if (request.ActivateCategoryId.HasValue && !ids.Take(3).Contains(request.ActivateCategoryId.Value))
        {
            throw new ValidationException("Solo puedes publicar automáticamente una categoría entre las tres primeras posiciones.");
        }

        var positions = ids.Select((id, index) => (id, position: index + 1))
            .ToDictionary(item => item.id, item => item.position);
        var updatedAt = DateTime.UtcNow;
        foreach (var category in categories)
        {
            var shouldActivate = category.Id == request.ActivateCategoryId && !category.IsActive;
            if (category.DisplayOrder == positions[category.Id] && !shouldActivate) continue;
            category.DisplayOrder = positions[category.Id];
            if (shouldActivate) category.IsActive = true;
            category.UpdatedAt = updatedAt;
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return await GetAllAsync(cancellationToken);
    }

    public async Task<CategoryDto> CreateAsync(SaveCategoryRequest request, CancellationToken cancellationToken = default)
    {
        if (await _categories.NameExistsAsync(request.Name.Trim(), null, cancellationToken))
        {
            throw new ValidationException("Ya existe una categoría con ese nombre.");
        }

        var category = new Category
        {
            Name = request.Name.Trim(),
            Description = request.Description?.Trim() ?? string.Empty,
            ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl.Trim(),
            IsActive = request.IsActive ?? true,
            CreatedAt = DateTime.UtcNow
        };

        await _categories.AddAsync(category, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return category.ToDto();
    }

    public async Task<CategoryDto> UpdateAsync(int id, SaveCategoryRequest request, CancellationToken cancellationToken = default)
    {
        var category = await _categories.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Categoría no encontrada.");

        if (await _categories.NameExistsAsync(request.Name.Trim(), id, cancellationToken))
        {
            throw new ValidationException("Ya existe una categoría con ese nombre.");
        }

        category.Name = request.Name.Trim();
        category.Description = request.Description?.Trim() ?? string.Empty;
        if (request.ImageUrl is not null)
        {
            category.ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl.Trim();
        }
        if (request.IsActive.HasValue)
        {
            category.IsActive = request.IsActive.Value;
        }
        category.UpdatedAt = DateTime.UtcNow;

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return category.ToDto();
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var category = await _categories.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Categoría no encontrada.");

        if (await _products.AnyByCategoryAsync(id, cancellationToken))
        {
            throw new ConflictException("La categoría tiene productos asociados. Reasígnalos antes de eliminarla.");
        }

        _categories.Remove(category);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAllAsync(CancellationToken cancellationToken = default)
    {
        if (await _products.CountAsync(cancellationToken) > 0)
        {
            throw new ConflictException("Existen productos asociados. Elimina o reasigna los productos antes de borrar las categorías.");
        }

        await _categories.DeleteAllAsync(cancellationToken);
    }

}
