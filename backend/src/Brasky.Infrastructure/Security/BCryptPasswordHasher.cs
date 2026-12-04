using Brasky.Application.Abstractions.Security;

namespace Brasky.Infrastructure.Security;

public sealed class BCryptPasswordHasher : IPasswordHasher
{
    private const int WorkFactor = 12;
    private static readonly string DummyHash =
        BCrypt.Net.BCrypt.HashPassword("brasky-timing-equalizer", WorkFactor);

    public string Hash(string password) => BCrypt.Net.BCrypt.HashPassword(password, WorkFactor);

    public bool Verify(string password, string hash)
    {
        try
        {
            return BCrypt.Net.BCrypt.Verify(password, hash);
        }
        catch (BCrypt.Net.SaltParseException)
        {
            return false;
        }
    }

    public bool VerifyDummy(string password)
    {
        BCrypt.Net.BCrypt.Verify(password, DummyHash);
        return false;
    }
}
