using Entities.Enums;

namespace Entities;

public class Machine : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public MachineType MachineType { get; set; }
}
