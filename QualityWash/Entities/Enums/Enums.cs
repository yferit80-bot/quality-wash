namespace Entities.Enums;

// Washing, Drying or Squeezing machine
public enum MachineType
{
    Washing = 1,
    Drying = 2,
    Squeezing = 3
}

// The four main washing sections (Zemin, Random, E-flow, Notr)
public enum Section
{
    Ground = 1,
    Random = 2,
    EFlow = 3,
    Neutral = 4
}

public enum Shift
{
    Day = 1,
    Night = 2
}

// The 3 finish buttons
public enum InspectionDecision
{
    SendToFinalInspection = 1,
    SendToRepair = 2,
    Ship = 3
}

public enum InspectionResult
{
    Passed = 1,
    Failed = 2
}
