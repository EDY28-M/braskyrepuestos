using Brasky.Application.Abstractions.Persistence;
using Brasky.Application.DTOs.Contact;
using Brasky.Domain.Entities;
using Brasky.Application.Abstractions.Security;

namespace Brasky.Application.Services;

public sealed class ContactService
{
    private readonly IContactMessageRepository _messages;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IEmailDelivery _email;

    public ContactService(IContactMessageRepository messages, IUnitOfWork unitOfWork, IEmailDelivery email)
    {
        _messages = messages;
        _unitOfWork = unitOfWork;
        _email = email;
    }

    public async Task<bool> SendAsync(ContactRequest request, CancellationToken cancellationToken = default)
    {
        var name = string.IsNullOrWhiteSpace(request.Name) ? "Consulta desde Inicio" : request.Name.Trim();
        await _messages.AddAsync(new ContactMessage
        {
            Name = name,
            Email = request.Email.Trim().ToLowerInvariant(),
            Phone = string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim(),
            Subject = string.IsNullOrWhiteSpace(request.Subject) ? null : request.Subject.Trim(),
            Message = request.Message.Trim(),
            CreatedAt = DateTime.UtcNow
        }, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        // Once persisted, finish scheduling independently of a browser disconnect.
        return await _email.SendContactAsync(request.Email.Trim(), name, request.Message.Trim(), CancellationToken.None);
    }
}
