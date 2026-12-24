using Business.Exceptions;
using Business.Helpers;
using Business.Models;
using DataAccess;
using Entities;
using Microsoft.EntityFrameworkCore;

namespace Business.Services;

public class UserService
{
    private const int AdminRoleId = 1; // seeded in AppDbContext
    private const int MinPasswordLength = 6;

    private readonly AppDbContext _db;

    public UserService(AppDbContext db)
    {
        _db = db;
    }

    private IQueryable<User> UsersWithLinks()
        => _db.Users
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .Include(u => u.UserGroups).ThenInclude(ug => ug.Group);

    public async Task<List<UserDto>> GetAllAsync()
    {
        var users = await UsersWithLinks().AsNoTracking().OrderBy(u => u.Id).ToListAsync();
        return users.Select(ToDto).ToList();
    }

    public async Task<UserDto?> GetByIdAsync(int id)
    {
        var user = await UsersWithLinks().AsNoTracking().FirstOrDefaultAsync(u => u.Id == id);
        return user == null ? null : ToDto(user);
    }

    // People of one group (used by the control page drop-downs)
    public async Task<List<PersonDto>> GetGroupMembersAsync(string groupName)
    {
        var users = await _db.Users
            .AsNoTracking()
            .Where(u => u.Status && u.UserGroups.Any(ug => ug.Group != null && ug.Group.Name == groupName))
            .OrderBy(u => u.FullName)
            .ToListAsync();

        return users.Select(u => new PersonDto(u.Id, u.FullName)).ToList();
    }

    public async Task<UserDto> CreateAsync(CreateUserRequest request, int currentUserId)
    {
        Validate(request.Username, request.FullName, request.RoleIds);
        CheckPassword(request.Password);

        // Usernames stay reserved even after a soft delete
        var taken = await _db.Users.IgnoreQueryFilters().AnyAsync(u => u.Username == request.Username.Trim());
        if (taken)
            throw new BusinessException("This username is already taken.");

        var roleIds = request.RoleIds.Distinct().ToList();
        var groupIds = (request.GroupIds ?? new List<int>()).Distinct().ToList();
        await EnsureLinksExist(roleIds, groupIds);

        PasswordHelper.CreateHash(request.Password, out var hash, out var salt);

        var user = new User
        {
            Username = request.Username.Trim(),
            FullName = request.FullName.Trim(),
            Email = request.Email ?? string.Empty,
            PasswordHash = hash,
            PasswordSalt = salt,
            CreatedUserId = currentUserId,
            LastUpdatedUserId = currentUserId
        };

        foreach (var roleId in roleIds)
            user.UserRoles.Add(new UserRole { RoleId = roleId, CreatedUserId = currentUserId, LastUpdatedUserId = currentUserId });
        foreach (var groupId in groupIds)
            user.UserGroups.Add(new UserGroup { GroupId = groupId, CreatedUserId = currentUserId, LastUpdatedUserId = currentUserId });

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        return (await GetByIdAsync(user.Id))!;
    }

    public async Task<UserDto?> UpdateAsync(int id, UpdateUserRequest request, int currentUserId)
    {
        Validate("-", request.FullName, request.RoleIds);

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == id);
        if (user == null) return null;

        var roleIds = request.RoleIds.Distinct().ToList();
        var groupIds = (request.GroupIds ?? new List<int>()).Distinct().ToList();
        await EnsureLinksExist(roleIds, groupIds);

        // Protect the admin from locking himself out
        if (id == currentUserId && !roleIds.Contains(AdminRoleId))
            throw new BusinessException("You cannot remove your own Admin role.");
        if (id == currentUserId && !request.Status)
            throw new BusinessException("You cannot deactivate your own account.");

        user.FullName = request.FullName.Trim();
        user.Email = request.Email ?? string.Empty;
        user.Status = request.Status;
        user.LastUpdatedUserId = currentUserId;
        user.LastUpdatedDate = DateTime.UtcNow;

        if (!string.IsNullOrWhiteSpace(request.NewPassword))
        {
            CheckPassword(request.NewPassword);
            PasswordHelper.CreateHash(request.NewPassword, out var hash, out var salt);
            user.PasswordHash = hash;
            user.PasswordSalt = salt;
        }

        // Sync the roles: switch old rows on/off and add the missing ones
        var roleRows = await _db.UserRoles.IgnoreQueryFilters().Where(ur => ur.UserId == id).ToListAsync();
        foreach (var row in roleRows)
        {
            var shouldBeActive = roleIds.Contains(row.RoleId);
            if (row.IsDeleted == shouldBeActive)
            {
                row.IsDeleted = !shouldBeActive;
                row.LastUpdatedUserId = currentUserId;
                row.LastUpdatedDate = DateTime.UtcNow;
            }
        }
        foreach (var roleId in roleIds)
        {
            if (roleRows.All(r => r.RoleId != roleId))
                _db.UserRoles.Add(new UserRole { UserId = id, RoleId = roleId, CreatedUserId = currentUserId, LastUpdatedUserId = currentUserId });
        }

        // Same for the groups
        var groupRows = await _db.UserGroups.IgnoreQueryFilters().Where(ug => ug.UserId == id).ToListAsync();
        foreach (var row in groupRows)
        {
            var shouldBeActive = groupIds.Contains(row.GroupId);
            if (row.IsDeleted == shouldBeActive)
            {
                row.IsDeleted = !shouldBeActive;
                row.LastUpdatedUserId = currentUserId;
                row.LastUpdatedDate = DateTime.UtcNow;
            }
        }
        foreach (var groupId in groupIds)
        {
            if (groupRows.All(r => r.GroupId != groupId))
                _db.UserGroups.Add(new UserGroup { UserId = id, GroupId = groupId, CreatedUserId = currentUserId, LastUpdatedUserId = currentUserId });
        }

        await _db.SaveChangesAsync();
        return await GetByIdAsync(id);
    }

    // Soft delete
    public async Task<bool> DeleteAsync(int id, int currentUserId)
    {
        if (id == currentUserId)
            throw new BusinessException("You cannot delete your own account.");

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == id);
        if (user == null) return false;

        user.IsDeleted = true;
        user.LastUpdatedUserId = currentUserId;
        user.LastUpdatedDate = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return true;
    }

    private async Task EnsureLinksExist(List<int> roleIds, List<int> groupIds)
    {
        var roleCount = await _db.Roles.CountAsync(r => roleIds.Contains(r.Id));
        if (roleCount != roleIds.Count)
            throw new BusinessException("One or more roles do not exist.");

        var groupCount = await _db.Groups.CountAsync(g => groupIds.Contains(g.Id));
        if (groupCount != groupIds.Count)
            throw new BusinessException("One or more groups do not exist.");
    }

    private static void Validate(string username, string fullName, List<int>? roleIds)
    {
        if (string.IsNullOrWhiteSpace(username))
            throw new BusinessException("Username is required.");
        if (string.IsNullOrWhiteSpace(fullName))
            throw new BusinessException("Full name is required.");
        if (roleIds == null || roleIds.Count == 0)
            throw new BusinessException("A user must have at least one role.");
    }

    private static void CheckPassword(string? password)
    {
        if (string.IsNullOrWhiteSpace(password) || password.Length < MinPasswordLength)
            throw new BusinessException($"Password must be at least {MinPasswordLength} characters.");
    }

    private static UserDto ToDto(User user)
    {
        var roles = user.UserRoles.Where(ur => ur.Role != null).ToList();
        var groups = user.UserGroups.Where(ug => ug.Group != null).ToList();
        return new UserDto(
            user.Id, user.Username, user.FullName, user.Email, user.Status,
            roles.Select(r => r.RoleId).ToList(),
            roles.Select(r => r.Role!.Name).ToList(),
            groups.Select(g => g.GroupId).ToList(),
            groups.Select(g => g.Group!.Name).ToList());
    }
}
