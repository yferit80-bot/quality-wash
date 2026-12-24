using Entities;
using Microsoft.EntityFrameworkCore;

namespace DataAccess;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<Group> Groups => Set<Group>();
    public DbSet<UserGroup> UserGroups => Set<UserGroup>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<Machine> Machines => Set<Machine>();
    public DbSet<Defect> Defects => Set<Defect>();
    public DbSet<Inspection> Inspections => Set<Inspection>();
    public DbSet<InspectionDefect> InspectionDefects => Set<InspectionDefect>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        // Soft delete: records with IsDeleted = true are hidden from all queries
        b.Entity<User>().HasQueryFilter(x => !x.IsDeleted);
        b.Entity<Role>().HasQueryFilter(x => !x.IsDeleted);
        b.Entity<UserRole>().HasQueryFilter(x => !x.IsDeleted);
        b.Entity<Group>().HasQueryFilter(x => !x.IsDeleted);
        b.Entity<UserGroup>().HasQueryFilter(x => !x.IsDeleted);
        b.Entity<Order>().HasQueryFilter(x => !x.IsDeleted);
        b.Entity<Machine>().HasQueryFilter(x => !x.IsDeleted);
        b.Entity<Defect>().HasQueryFilter(x => !x.IsDeleted);
        b.Entity<Inspection>().HasQueryFilter(x => !x.IsDeleted);
        b.Entity<InspectionDefect>().HasQueryFilter(x => !x.IsDeleted);

        // Unique values (deleted rows keep their value, so a deleted order number cannot be reused)
        b.Entity<User>().HasIndex(x => x.Username).IsUnique();
        b.Entity<Order>().HasIndex(x => x.OrderNumber).IsUnique();

        b.Entity<Inspection>().HasOne(x => x.WashingMachine).WithMany().HasForeignKey(x => x.WashingMachineId);
        b.Entity<Inspection>().HasOne(x => x.DryingMachine).WithMany().HasForeignKey(x => x.DryingMachineId);
        b.Entity<Inspection>().HasOne(x => x.SqueezingMachine).WithMany().HasForeignKey(x => x.SqueezingMachineId);
        b.Entity<Inspection>().HasOne(x => x.OperatorUser).WithMany().HasForeignKey(x => x.OperatorUserId);
        b.Entity<Inspection>().HasOne(x => x.SupervisorUser).WithMany().HasForeignKey(x => x.SupervisorUserId);

        // Inspection has several links to Machine and User.
        // "Restrict" avoids SQL Server "multiple cascade paths" errors.
        foreach (var fk in b.Model.GetEntityTypes().SelectMany(e => e.GetForeignKeys()))
        {
            fk.DeleteBehavior = DeleteBehavior.Restrict;
        }

        var seedDate = new DateTime(2026, 1, 1);

        // Built-in roles and groups
        b.Entity<Role>().HasData(
            new Role { Id = 1, Name = RoleNames.Admin, CreatedDate = seedDate, LastUpdatedDate = seedDate },
            new Role { Id = 2, Name = RoleNames.User, CreatedDate = seedDate, LastUpdatedDate = seedDate });

        b.Entity<Group>().HasData(
            new Group { Id = 1, Name = GroupNames.MachineOperator, CreatedDate = seedDate, LastUpdatedDate = seedDate },
            new Group { Id = 2, Name = GroupNames.SectionSupervisor, CreatedDate = seedDate, LastUpdatedDate = seedDate });
    }
}
