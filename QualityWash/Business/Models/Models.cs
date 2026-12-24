using Entities.Enums;

namespace Business.Models;

// ---------- Users ----------
public record UserDto(
    int Id, string Username, string FullName, string Email, bool Status,
    List<int> RoleIds, List<string> RoleNames,
    List<int> GroupIds, List<string> GroupNames);

public record CreateUserRequest(
    string Username, string FullName, string Email, string Password,
    List<int> RoleIds, List<int> GroupIds);

public record UpdateUserRequest(
    string FullName, string Email, List<int> RoleIds, List<int> GroupIds,
    bool Status = true, string? NewPassword = null);

// Small item for drop-downs (people of a group)
public record PersonDto(int Id, string FullName);

// ---------- Inspection ----------
public record StartInspectionRequest(
    int OrderId, int WashingMachineId, int DryingMachineId, int SqueezingMachineId,
    int OperatorUserId, int SupervisorUserId, Section Section,
    string ModelName, string FabricType, int TotalQuantity, string BrandaNumber, Shift Shift);

public record AddDefectRequest(int DefectId);

public record FinishInspectionRequest(int ElapsedSeconds, string? Note, InspectionDecision Decision);

public record InspectionItemDto(int DefectId, string Name, bool IsDefect, int Count, double Percent);

// Everything the control page needs
public record InspectionDto(
    int Id, int OrderId, string OrderNumber, string ModelName, string FabricType,
    Section Section, int TotalQuantity, string BrandaNumber, Shift Shift,
    int CheckedCount, int DefectiveCount,
    List<InspectionItemDto> Items, int TotalDefectCount, double TotalDefectPercent,
    bool IsFinished, InspectionResult? Result, InspectionDecision? Decision,
    int DurationSeconds, string? Note);

// A row of the "Inspections" list page
public record InspectionRowDto(
    int Id, string OrderNumber, string ModelName, Section Section, Shift Shift,
    string OperatorName, string SupervisorName, int TotalQuantity, int CheckedCount,
    double TotalDefectPercent, InspectionResult? Result, InspectionDecision? Decision,
    int DurationSeconds, DateTime StartedAt);
