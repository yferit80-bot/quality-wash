namespace Entities;

public class Role : BaseEntity, INamedEntity
{
    public string Name { get; set; } = string.Empty;
}
