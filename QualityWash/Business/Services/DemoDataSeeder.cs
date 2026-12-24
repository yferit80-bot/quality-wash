using Business.Helpers;
using DataAccess;
using Entities;
using Entities.Enums;
using Microsoft.EntityFrameworkCore;

namespace Business.Services;

// Fills an empty database with sample data so the system can be tried right away.
// It runs only when there are no orders, machines or defects yet.
public class DemoDataSeeder
{
    private readonly AppDbContext _db;

    public DemoDataSeeder(AppDbContext db)
    {
        _db = db;
    }

    public async Task SeedAsync()
    {
        if (await _db.Orders.IgnoreQueryFilters().AnyAsync()) return;
        if (await _db.Machines.IgnoreQueryFilters().AnyAsync()) return;
        if (await _db.Defects.IgnoreQueryFilters().AnyAsync()) return;

        _db.Orders.Add(new Order { OrderNumber = "ORD-1001", ModelName = "Slim Fit Jean", FabricType = "Denim" });
        _db.Orders.Add(new Order { OrderNumber = "ORD-1002", ModelName = "Cargo Pants", FabricType = "Gabardine" });

        _db.Machines.Add(new Machine { Name = "Washer 1", MachineType = MachineType.Washing });
        _db.Machines.Add(new Machine { Name = "Washer 2", MachineType = MachineType.Washing });
        _db.Machines.Add(new Machine { Name = "Dryer 1", MachineType = MachineType.Drying });
        _db.Machines.Add(new Machine { Name = "Dryer 2", MachineType = MachineType.Drying });
        _db.Machines.Add(new Machine { Name = "Squeezer 1", MachineType = MachineType.Squeezing });

        // The same defect list for every section: first one is "Okay" (not a defect)
        var names = new[] { "Hole", "Stain", "Tear", "Color Difference", "Crease", "Loose Thread", "Shrinkage", "Bleeding" };
        var colors = new[] { "#ffcdd2", "#ffe0b2", "#fff9c4", "#bbdefb", "#e1bee7", "#d7ccc8", "#b2ebf2", "#f8bbd0" };

        foreach (var section in Enum.GetValues<Section>())
        {
            _db.Defects.Add(new Defect
            {
                Name = "Okay", IsDefect = false, SortOrder = 1, Section = section, ColorCode = "#c8e6c9"
            });

            for (var i = 0; i < names.Length; i++)
            {
                _db.Defects.Add(new Defect
                {
                    Name = names[i], IsDefect = true, SortOrder = i + 2, Section = section, ColorCode = colors[i]
                });
            }
        }

        await AddUserAsync("operator1", "Ali Operator", "Op12345", RoleNames.User, GroupNames.MachineOperator);
        await AddUserAsync("operator2", "Veli Operator", "Op12345", RoleNames.User, GroupNames.MachineOperator);
        await AddUserAsync("supervisor1", "Ayse Supervisor", "Sup12345", RoleNames.User, GroupNames.SectionSupervisor);
        await AddUserAsync("user1", "Standard User", "User1234", RoleNames.User, null);

        await _db.SaveChangesAsync();
    }

    private async Task AddUserAsync(string username, string fullName, string password, string roleName, string? groupName)
    {
        if (await _db.Users.IgnoreQueryFilters().AnyAsync(u => u.Username == username)) return;

        PasswordHelper.CreateHash(password, out var hash, out var salt);
        var user = new User { Username = username, FullName = fullName, PasswordHash = hash, PasswordSalt = salt };

        var role = await _db.Roles.FirstAsync(r => r.Name == roleName);
        user.UserRoles.Add(new UserRole { RoleId = role.Id });

        if (groupName != null)
        {
            var group = await _db.Groups.FirstAsync(g => g.Name == groupName);
            user.UserGroups.Add(new UserGroup { GroupId = group.Id });
        }

        _db.Users.Add(user);
    }
}
