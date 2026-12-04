using Brasky.Application.DTOs.Contact;
using Brasky.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Brasky.Api.Controllers;

[ApiController]
[Route("api/contact")]
public sealed class ContactController : ControllerBase
{
    private readonly ContactService _contact;

    public ContactController(ContactService contact) => _contact = contact;

    [HttpPost]
    [AllowAnonymous]
    [EnableRateLimiting("contact")]
    public async Task<IActionResult> Send([FromBody] ContactRequest request, CancellationToken cancellationToken)
    {
        var delivered = await _contact.SendAsync(request, cancellationToken);
        return Ok(new
        {
            message = delivered ? "Mensaje enviado al equipo de BRAKSY. Te responderemos a tu correo." : "Recibimos tu consulta. El aviso por correo está pendiente de entrega; tu mensaje ya quedó guardado.",
            deliveryStatus = delivered ? "sent" : "queued",
            confirmationSent = false
        });
    }
}
