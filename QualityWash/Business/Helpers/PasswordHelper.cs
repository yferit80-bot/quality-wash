using System.Security.Cryptography;

namespace Business.Helpers;

public static class PasswordHelper
{
    private const int Iterations = 100_000;

    // Creates a random salt and a hash of (password + salt)
    public static void CreateHash(string password, out byte[] hash, out byte[] salt)
    {
        salt = RandomNumberGenerator.GetBytes(16);
        hash = Rfc2898DeriveBytes.Pbkdf2(password, salt, Iterations, HashAlgorithmName.SHA256, 32);
    }

    // Re-computes the hash with the stored salt and compares
    public static bool Verify(string password, byte[] hash, byte[] salt)
    {
        var computed = Rfc2898DeriveBytes.Pbkdf2(password, salt, Iterations, HashAlgorithmName.SHA256, 32);
        return CryptographicOperations.FixedTimeEquals(computed, hash);
    }
}
