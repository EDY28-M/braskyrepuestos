namespace Brasky.Application.Abstractions.Security;

public interface IPasswordHasher
{
    string Hash(string password);
    bool Verify(string password, string hash);

    /// <summary>
    /// Verificación de costo equivalente para usuarios inexistentes o inactivos.
    /// Evita revelar por tiempo de respuesta si una cuenta existe.
    /// </summary>
    bool VerifyDummy(string password);
}
