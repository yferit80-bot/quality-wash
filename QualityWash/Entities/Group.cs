namespace Entities;

// A group of people, e.g. "Machine Operator"
public class Group : BaseEntity, INamedEntity
{
    public string Name { get; set; } = string.Empty;
}
