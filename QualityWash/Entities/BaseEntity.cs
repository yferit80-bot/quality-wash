namespace Entities;

// Every table has these 7 columns (required by the assignment)
public abstract class BaseEntity
{
    public int Id { get; set; }
    public int CreatedUserId { get; set; }
    public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
    public int LastUpdatedUserId { get; set; }
    public DateTime LastUpdatedDate { get; set; } = DateTime.UtcNow;
    public bool Status { get; set; } = true;
    public bool IsDeleted { get; set; } = false; // soft delete
}

// Tables that have a Name column (Role, Group)
public interface INamedEntity
{
    string Name { get; set; }
}
