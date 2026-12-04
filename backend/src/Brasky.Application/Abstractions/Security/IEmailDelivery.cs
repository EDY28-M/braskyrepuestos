namespace Brasky.Application.Abstractions.Security;

public interface IEmailDelivery
{
    Task<bool> SendContactAsync(string email, string name, string message, CancellationToken cancellationToken);
    Task SendPasswordResetAsync(string email, string token, CancellationToken cancellationToken);
}
