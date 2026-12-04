using Brasky.Application.DTOs.Categories;
using Brasky.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Brasky.Api.Controllers;

[ApiController]
[Route("api/categories")]
public sealed class CategoriesController : ControllerBase
{
    private readonly CategoryService _categories;

    public CategoriesController(CategoryService categories) => _categories = categories;

    [HttpGet("public")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublic(CancellationToken cancellationToken) =>
        Ok(await _categories.GetPublicAsync(cancellationToken));

    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken) =>
        Ok(await _categories.GetAllAsync(cancellationToken));

    [HttpPut("order")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Reorder([FromBody] ReorderCategoriesRequest request, CancellationToken cancellationToken) =>
        Ok(await _categories.ReorderAsync(request, cancellationToken));

    [HttpGet("{id:int}")]
    [Authorize]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken) =>
        Ok(await _categories.GetByIdAsync(id, cancellationToken));

    [HttpPost]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Create([FromBody] SaveCategoryRequest request, CancellationToken cancellationToken)
    {
        var category = await _categories.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = category.Id }, category);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Update(int id, [FromBody] SaveCategoryRequest request, CancellationToken cancellationToken) =>
        Ok(await _categories.UpdateAsync(id, request, cancellationToken));

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _categories.DeleteAsync(id, cancellationToken);
        return Ok(new { message = "Categoría eliminada correctamente." });
    }

    [HttpDelete("delete-all")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> DeleteAll(CancellationToken cancellationToken)
    {
        await _categories.DeleteAllAsync(cancellationToken);
        return Ok(new { message = "Todas las categorías fueron eliminadas." });
    }
}
