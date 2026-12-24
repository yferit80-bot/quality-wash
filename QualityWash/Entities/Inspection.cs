using Entities.Enums;

namespace Entities;

// One quality control (the header of the control page)
public class Inspection : BaseEntity
{
    public int OrderId { get; set; }
    public Order? Order { get; set; }

    public int WashingMachineId { get; set; }
    public Machine? WashingMachine { get; set; }
    public int DryingMachineId { get; set; }
    public Machine? DryingMachine { get; set; }
    public int SqueezingMachineId { get; set; }
    public Machine? SqueezingMachine { get; set; }

    public int OperatorUserId { get; set; }
    public User? OperatorUser { get; set; }
    public int SupervisorUserId { get; set; }
    public User? SupervisorUser { get; set; }

    public Section Section { get; set; }
    public string ModelName { get; set; } = string.Empty;
    public string FabricType { get; set; } = string.Empty;
    public int TotalQuantity { get; set; }
    public string BrandaNumber { get; set; } = string.Empty;
    public Shift Shift { get; set; }

    public DateTime StartedAt { get; set; } = DateTime.UtcNow;
    public int DurationSeconds { get; set; }          // stopwatch result
    public string? SupervisorNote { get; set; }       // max 250 characters
    public InspectionDecision? Decision { get; set; } // which finish button was used
    public InspectionResult? Result { get; set; }     // Passed / Failed
    public bool IsFinished { get; set; }

    public ICollection<InspectionDefect> Defects { get; set; } = new List<InspectionDefect>();
}
