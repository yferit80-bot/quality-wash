namespace Entities;

// Role names (used in [Authorize(Roles = ...)] and in Angular)
public static class RoleNames
{
    public const string Admin = "Admin";
    public const string User = "User";
}

// Group names (people lists on the control page)
public static class GroupNames
{
    public const string MachineOperator = "Machine Operator";
    public const string SectionSupervisor = "Section Supervisor";
}
