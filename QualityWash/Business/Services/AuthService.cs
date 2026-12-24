using Business.Helpers;
using DataAccess;
using Entities;
using Microsoft.EntityFrameworkCore;

namespace Business.Services;

public record LoginResult(User User, List<string> Roles);

public class AuthService
{
    private readonly AppDbContext _db;

    public AuthService(AppDbContext db)
    {
        _db = db;
    }

    // Returns null when username or password is wrong
    public async Task<LoginResult?> ValidateAsync(string username, string password)
    {
        var user = await _db.Users
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Username == username && u.Status);

        if (user == null || !PasswordHelper.Verify(password, user.PasswordHash, user.PasswordSalt))
            return null;

        var roles = user.UserRoles
            .Where(ur => ur.Role != null)
            .Select(ur => ur.Role!.Name)
            .ToList();

        return new LoginResult(user, roles);
    }

    // On first run: create the default admin user (admin / Admin123!)
    public async Task EnsureAdminAsync()
    {
        if (await _db.Users.IgnoreQueryFilters().AnyAsync()) return;

        PasswordHelper.CreateHash("Admin123!", out var hash, out var salt);
        var admin = new User
        {
            Username = "admin",
            FullName = "System Admin",
            PasswordHash = hash,
            PasswordSalt = salt
        };
        admin.UserRoles.Add(new UserRole { RoleId = 1 });

        _db.Users.Add(admin);
        await _db.SaveChangesAsync();
    }
}
