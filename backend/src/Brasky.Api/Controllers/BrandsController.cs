using Brasky.Application.DTOs.Brands;
using Brasky.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Brasky.Api.Controllers;

[ApiController]
[Route("api/nombremarcas")]
public sealed class BrandsController : ControllerBase
{
    private readonly BrandService _brands;

    public BrandsController(BrandService brands) => _brands = brands;

    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken) =>
        Ok(await _brands.GetAllAsync(cancellationToken));

    [HttpGet("{id:int}")]
    [Authorize]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken) =>
        Ok(await _brands.GetByIdAsync(id, cancellationToken));

    [HttpPost]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Create([FromBody] SaveBrandRequest request, CancellationToken cancellationToken)
    {
        var brand = await _brands.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = brand.Id }, brand);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Update(int id, [FromBody] SaveBrandRequest request, CancellationToken cancellationToken) =>
        Ok(await _brands.UpdateAsync(id, request, cancellationToken));

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _brands.DeleteAsync(id, cancellationToken);
        return Ok(new { message = "Marca eliminada correctamente." });
    }

    [HttpDelete("delete-all")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> DeleteAll(CancellationToken cancellationToken)
    {
        await _brands.DeleteAllAsync(cancellationToken);
        return Ok(new { message = "Todas las marcas fueron eliminadas." });
    }
}
