using System.Net;
using System.Net.Mail;
using System.Net.Http.Json;
using System.Text.Json;
using Brasky.Application.Abstractions.Security;
using Microsoft.AspNetCore.DataProtection;

namespace Brasky.Api.Services;

// A durable encrypted queue protects consultations and reset links across restarts.
// No API credentials, message bodies or reset tokens are written to application logs.
public sealed class EmailDeliveryService : BackgroundService, IEmailDelivery
{
    private sealed record Message(string To, string Subject, string Html, string? ReplyTo);
    private sealed record Pending(string Payload, DateTime ExpiresAt, DateTime NextAttempt, int Attempts);
    private readonly IConfiguration _config;
    private readonly ILogger<EmailDeliveryService> _logger;
    private readonly IHttpClientFactory _http;
    private readonly IDataProtector _protector;
    private readonly SemaphoreSlim _gate = new(1, 1);
    private readonly string _directory;
    private readonly IHostEnvironment _environment;
    private int RetrySeconds => _environment.IsDevelopment() ? Math.Max(1, _config.GetValue("EmailSettings:RetrySeconds", 30)) : 30;
    public EmailDeliveryService(IConfiguration config, ILogger<EmailDeliveryService> logger,
        IHttpClientFactory http, IDataProtectionProvider protection, IHostEnvironment environment)
    {
        _config = config; _logger = logger; _http = http; _environment = environment;
        _protector = protection.CreateProtector("Brasky.EmailOutbox.v1");
        _directory = config["EmailSettings:OutboxPath"] ?? (environment.IsProduction()
            ? "/var/lib/brasky/mail-outbox" : Path.Combine(environment.ContentRootPath, "App_Data", "mail-outbox"));
    }

    public Task<bool> SendContactAsync(string email, string name, string message, CancellationToken cancellationToken)
    {
        var recipient = _config["EmailSettings:ContactRecipientEmail"] ?? _config["EmailSettings:SenderEmail"] ?? "";
        var body = $"<p>Recibiste una consulta desde la página de BRAKSY.</p><p><strong>Correo:</strong> {WebUtility.HtmlEncode(email)}</p><p><strong>Nombre:</strong> {WebUtility.HtmlEncode(name)}</p><p style='white-space:pre-wrap'>{WebUtility.HtmlEncode(message)}</p><p>Responde a este correo para comunicarte con el cliente.</p>";
        return QueueAsync(new(recipient, "Nueva consulta · BRAKSY Repuestos", Frame("Una nueva consulta", body), email), TimeSpan.FromDays(1), cancellationToken);
    }

    public async Task SendPasswordResetAsync(string email, string token, CancellationToken cancellationToken)
    {
        var origin = _config["AppSettings:FrontendUrl"]?.TrimEnd('/');
        if (!Uri.TryCreate(origin, UriKind.Absolute, out var uri) || uri.Scheme is not ("http" or "https"))
            throw new InvalidOperationException("Falta la URL pública para recuperar la contraseña.");
        var link = WebUtility.HtmlEncode($"{origin}/admin/reset-password?token={Uri.EscapeDataString(token)}");
        var body = $"<p>Recibimos una solicitud para restablecer tu contraseña.</p><p><a style='display:inline-block;background:#193e8f;color:#fff;padding:14px 20px;text-decoration:none;border-radius:6px' href='{link}'>Restablecer contraseña</a></p><p>El enlace vence en 30 minutos y solo puede usarse una vez.</p><p>Si no lo solicitaste, puedes ignorar este mensaje. Tu contraseña no cambiará.</p><p style='word-break:break-all'>También puedes abrir este enlace: {link}</p>";
        await QueueAsync(new(email, "Recupera tu acceso · BRAKSY Repuestos", Frame("Recupera tu acceso", body), null), TimeSpan.FromMinutes(28), cancellationToken);
    }

    private static string Frame(string title, string body) => $"<!doctype html><html lang='es'><body style='font-family:Arial,sans-serif;color:#333;background:#f5f5f5;padding:24px'><div style='max-width:560px;margin:auto;background:white;padding:28px;border-radius:8px'><p style='color:#193e8f;font-weight:bold'>BRAKSY REPUESTOS</p><h1 style='font-size:24px'>{title}</h1>{body}<hr style='border:0;border-top:1px solid #eee;margin-top:28px'><p style='font-size:12px;color:#666'>BRAKSY Repuestos · Ate, Lima</p></div></body></html>";

    private async Task<bool> QueueAsync(Message message, TimeSpan lifetime, CancellationToken cancellationToken)
    {
        Directory.CreateDirectory(_directory);
        var path = Path.Combine(_directory, $"{Guid.NewGuid():N}.json");
        var pending = new Pending(_protector.Protect(JsonSerializer.Serialize(message)), DateTime.UtcNow.Add(lifetime), DateTime.UtcNow, 0);
        await WriteAsync(path, pending, cancellationToken);
        return await DispatchAsync(path, cancellationToken);
    }

    private static async Task WriteAsync(string path, Pending pending, CancellationToken cancellationToken)
    {
        var temporary = path + ".tmp";
        await File.WriteAllTextAsync(temporary, JsonSerializer.Serialize(pending), cancellationToken);
        File.Move(temporary, path, overwrite: true);
    }

    private async Task<bool> DispatchAsync(string path, CancellationToken cancellationToken)
    {
        await _gate.WaitAsync(cancellationToken);
        try
        {
            if (!File.Exists(path)) return true;
            var pending = JsonSerializer.Deserialize<Pending>(await File.ReadAllTextAsync(path, cancellationToken))!;
            if (pending.ExpiresAt <= DateTime.UtcNow) { File.Delete(path); return false; }
            if (pending.NextAttempt > DateTime.UtcNow) return false;
            try
            {
                var message = JsonSerializer.Deserialize<Message>(_protector.Unprotect(pending.Payload))!;
                using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
                timeout.CancelAfter(TimeSpan.FromSeconds(12));
                await SendAsync(message, timeout.Token);
                File.Delete(path);
                _logger.LogInformation("Correo entregado al proveedor de envío.");
                return true;
            }
            catch (Exception error) when (error is not OperationCanceledException || !cancellationToken.IsCancellationRequested)
            {
                _logger.LogWarning("Entrega de correo pendiente ({FailureType}); se reintentará desde la cola protegida.", error.GetType().Name);
                await WriteAsync(path, pending with { Attempts = pending.Attempts + 1, NextAttempt = DateTime.UtcNow.AddSeconds(Math.Min(600, RetrySeconds * Math.Pow(2, Math.Min(pending.Attempts, 5)))) }, cancellationToken);
                return false;
            }
        }
        finally { _gate.Release(); }
    }

    private async Task SendAsync(Message message, CancellationToken cancellationToken)
    {
        var sender = _config["EmailSettings:SenderEmail"] ?? throw new InvalidOperationException("Falta el remitente de correo.");
        var senderName = _config["EmailSettings:SenderName"] ?? "BRAKSY Repuestos";
        var apiKey = _config["EmailSettings:BrevoApiKey"];
        if (!string.IsNullOrWhiteSpace(apiKey) && !apiKey.StartsWith("${"))
        {
            var payload = new Dictionary<string, object> {
                ["sender"] = new { name = senderName, email = sender },
                ["to"] = new[] { new { email = message.To } },
                ["subject"] = message.Subject, ["htmlContent"] = message.Html
            };
            if (message.ReplyTo is not null) payload["replyTo"] = new { email = message.ReplyTo };
            using var request = new HttpRequestMessage(HttpMethod.Post, "https://api.brevo.com/v3/smtp/email") { Content = JsonContent.Create(payload) };
            request.Headers.Add("api-key", apiKey);
            using var response = await _http.CreateClient("email").SendAsync(request, cancellationToken);
            response.EnsureSuccessStatusCode();
            return;
        }
        using var mail = new MailMessage { From = new MailAddress(sender, senderName), Subject = message.Subject, Body = message.Html, IsBodyHtml = true };
        mail.To.Add(message.To);
        if (message.ReplyTo is not null) mail.ReplyToList.Add(message.ReplyTo);
        var host = _config["EmailSettings:SmtpServer"] ?? throw new InvalidOperationException("Falta el servidor SMTP.");
        var localTest = _environment.IsDevelopment() && host is "127.0.0.1" or "localhost";
        if (!localTest && string.IsNullOrWhiteSpace(_config["EmailSettings:Password"]))
            throw new InvalidOperationException("Falta configurar una credencial válida de correo.");
        using var smtp = new SmtpClient(host, _config.GetValue("EmailSettings:SmtpPort", 587)) {
            EnableSsl = _config.GetValue("EmailSettings:EnableSsl", true),
            UseDefaultCredentials = false,
            Credentials = new NetworkCredential(sender, _config["EmailSettings:Password"]),
            Timeout = 10000
        };
        if (localTest) smtp.Credentials = null;
        await smtp.SendMailAsync(mail, cancellationToken);
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Procesador de correo iniciado con intervalo de {Interval} segundos.", RetrySeconds);
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(RetrySeconds));
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            if (!Directory.Exists(_directory)) continue;
            foreach (var path in Directory.EnumerateFiles(_directory, "*.json").Take(50))
            {
                try { await DispatchAsync(path, stoppingToken); }
                catch (Exception error) when (!stoppingToken.IsCancellationRequested)
                { _logger.LogWarning("No se pudo procesar un correo pendiente ({FailureType}).", error.GetType().Name); }
            }
        }
    }
}
