using System.ComponentModel.DataAnnotations;

namespace Brasky.Application.DTOs.Brands;

public sealed class BrandDto
{
    public int Id { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public int ProductCount { get; set; }
}

public sealed class SaveBrandRequest
{
    [Required(ErrorMessage = "El nombre de la marca es obligatorio.")]
    [MinLength(2, ErrorMessage = "El nombre debe tener al menos 2 caracteres.")]
    [MaxLength(120)]
    public string Nombre { get; set; } = string.Empty;

    public bool? IsActive { get; set; }
}
