using System.ComponentModel.DataAnnotations;

namespace Brasky.Application.DTOs.Contact;

public sealed class ContactRequest
{
    [MaxLength(140)]
    public string Name { get; set; } = string.Empty;

    [Required(ErrorMessage = "El correo es obligatorio.")]
    [EmailAddress(ErrorMessage = "Ingresa un correo válido.")]
    [MaxLength(180)]
    public string Email { get; set; } = string.Empty;

    [MaxLength(40)]
    public string? Phone { get; set; }

    [MaxLength(180)]
    public string? Subject { get; set; }

    [Required(ErrorMessage = "El mensaje es obligatorio.")]
    [MinLength(5, ErrorMessage = "El mensaje es demasiado corto.")]
    [MaxLength(4000)]
    public string Message { get; set; } = string.Empty;
}
