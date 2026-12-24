using Business.Exceptions;
using Business.Models;
using DataAccess;
using Entities;
using Entities.Enums;
using Microsoft.EntityFrameworkCore;

namespace Business.Services;

// All rules of the quality control page live here.
public class InspectionService
{
    private const int MaxNoteLength = 250;
    private const double FailPercent = 15.0;      // total defect percent below this = Passed
    private const int MinCheckedPercent = 10;      // must check at least 10% of the total quantity

    private readonly AppDbContext _db;

    public InspectionService(AppDbContext db)
    {
        _db = db;
    }

    // "Start Inspection" button: saves the header and starts the control
    public async Task<InspectionDto> StartAsync(StartInspectionRequest r, int userId)
    {
        if (r.TotalQuantity <= 0) throw new BusinessException("Total quantity must be greater than 0.");
        if (string.IsNullOrWhiteSpace(r.BrandaNumber)) throw new BusinessException("Branda number is required.");
        if (string.IsNullOrWhiteSpace(r.ModelName)) throw new BusinessException("Model name is required.");
        if (string.IsNullOrWhiteSpace(r.FabricType)) throw new BusinessException("Fabric type is required.");
        if (!Enum.IsDefined(typeof(Shift), r.Shift)) throw new BusinessException("Shift is invalid.");
        if (!Enum.IsDefined(typeof(Section), r.Section)) throw new BusinessException("Section is invalid.");

        if (!await _db.Orders.AnyAsync(o => o.Id == r.OrderId))
            throw new BusinessException("Order not found.");

        await CheckMachineAsync(r.WashingMachineId, MachineType.Washing, "Washing");
        await CheckMachineAsync(r.DryingMachineId, MachineType.Drying, "Drying");
        await CheckMachineAsync(r.SqueezingMachineId, MachineType.Squeezing, "Squeezing");

        await CheckPersonAsync(r.OperatorUserId, GroupNames.MachineOperator);
        await CheckPersonAsync(r.SupervisorUserId, GroupNames.SectionSupervisor);

        var inspection = new Inspection
        {
            OrderId = r.OrderId,
            WashingMachineId = r.WashingMachineId,
            DryingMachineId = r.DryingMachineId,
            SqueezingMachineId = r.SqueezingMachineId,
            OperatorUserId = r.OperatorUserId,
            SupervisorUserId = r.SupervisorUserId,
            Section = r.Section,
            ModelName = r.ModelName.Trim(),
            FabricType = r.FabricType.Trim(),
            TotalQuantity = r.TotalQuantity,
            BrandaNumber = r.BrandaNumber.Trim(),
            Shift = r.Shift,
            StartedAt = DateTime.UtcNow,
            CreatedUserId = userId,
            LastUpdatedUserId = userId
        };

        _db.Inspections.Add(inspection);
        await _db.SaveChangesAsync();
        return (await GetAsync(inspection.Id))!;
    }

    // One click on a defect box = one pair of trousers. Saved to the database immediately.
    public async Task<InspectionDto> AddDefectAsync(int inspectionId, int defectId, int userId)
    {
        var inspection = await _db.Inspections.FirstOrDefaultAsync(i => i.Id == inspectionId)
            ?? throw new BusinessException("Inspection not found.");

        var defect = await _db.Defects.FirstOrDefaultAsync(d => d.Id == defectId)
            ?? throw new BusinessException("Defect not found.");

        if (defect.Section != inspection.Section)
            throw new BusinessException("This defect does not belong to the section of this inspection.");

        var checkedCount = await _db.InspectionDefects.CountAsync(x => x.InspectionId == inspectionId);
        if (checkedCount >= inspection.TotalQuantity)
            throw new BusinessException("Checked quantity cannot be more than the total quantity.");

        _db.InspectionDefects.Add(new InspectionDefect
        {
            InspectionId = inspectionId,
            DefectId = defectId,
            CreatedUserId = userId,
            LastUpdatedUserId = userId
        });

        // The result is out of date until the control is finished again
        inspection.IsFinished = false;
        inspection.LastUpdatedUserId = userId;
        inspection.LastUpdatedDate = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return (await GetAsync(inspectionId))!;
    }

    // "Delete" button in the table: removes all rows of that defect (soft delete)
    public async Task<InspectionDto> RemoveDefectAsync(int inspectionId, int defectId, int userId)
    {
        var inspection = await _db.Inspections.FirstOrDefaultAsync(i => i.Id == inspectionId)
            ?? throw new BusinessException("Inspection not found.");

        var rows = await _db.InspectionDefects
            .Where(x => x.InspectionId == inspectionId && x.DefectId == defectId)
            .ToListAsync();

        foreach (var row in rows)
        {
            row.IsDeleted = true;
            row.LastUpdatedUserId = userId;
            row.LastUpdatedDate = DateTime.UtcNow;
        }

        inspection.IsFinished = false;
        inspection.LastUpdatedUserId = userId;
        inspection.LastUpdatedDate = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return (await GetAsync(inspectionId))!;
    }

    // One of the 3 finish buttons
    public async Task<InspectionDto> FinishAsync(int inspectionId, FinishInspectionRequest r, int userId)
    {
        var inspection = await _db.Inspections.FirstOrDefaultAsync(i => i.Id == inspectionId)
            ?? throw new BusinessException("Inspection not found.");

        if (!Enum.IsDefined(typeof(InspectionDecision), r.Decision))
            throw new BusinessException("Decision is invalid.");

        var note = r.Note?.Trim();
        if (note != null && note.Length > MaxNoteLength)
            throw new BusinessException($"The note can be at most {MaxNoteLength} characters.");

        var (checkedCount, defectiveCount) = await CountAsync(inspectionId);

        // Rule: checked quantity must be at least 10% of the total quantity
        if (checkedCount * 100 < inspection.TotalQuantity * MinCheckedPercent)
            throw new BusinessException(
                $"At least {MinCheckedPercent}% of the total quantity must be checked. Checked: {checkedCount}, total: {inspection.TotalQuantity}.");

        // Rule: total defect percent below 15% = Passed, otherwise Failed
        var percent = defectiveCount * 100.0 / checkedCount;
        inspection.Result = percent < FailPercent ? InspectionResult.Passed : InspectionResult.Failed;
        inspection.Decision = r.Decision;
        inspection.SupervisorNote = note;
        inspection.DurationSeconds = Math.Max(0, r.ElapsedSeconds);
        inspection.IsFinished = true;
        inspection.LastUpdatedUserId = userId;
        inspection.LastUpdatedDate = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return (await GetAsync(inspectionId))!;
    }

    public async Task<InspectionDto?> GetAsync(int id)
    {
        var inspection = await _db.Inspections.AsNoTracking()
            .Include(i => i.Order)
            .FirstOrDefaultAsync(i => i.Id == id);
        if (inspection == null) return null;

        var rows = await _db.InspectionDefects.AsNoTracking()
            .Where(x => x.InspectionId == id)
            .Include(x => x.Defect)
            .ToListAsync();

        var checkedCount = rows.Count;
        var defectiveCount = rows.Count(x => x.Defect != null && x.Defect.IsDefect);

        // Group the clicks by defect: "Hole x 3"
        var items = rows
            .Where(x => x.Defect != null)
            .GroupBy(x => x.DefectId)
            .Select(g => new { Defect = g.First().Defect!, Count = g.Count() })
            .OrderBy(g => g.Defect.SortOrder)
            .Select(g => new InspectionItemDto(
                g.Defect.Id,
                g.Defect.Name,
                g.Defect.IsDefect,
                g.Count,
                // "Not a defect" items (for example Okay) always have 0 percent
                g.Defect.IsDefect && checkedCount > 0 ? g.Count * 100.0 / checkedCount : 0))
            .ToList();

        var totalPercent = checkedCount > 0 ? defectiveCount * 100.0 / checkedCount : 0;

        return new InspectionDto(
            inspection.Id, inspection.OrderId, inspection.Order?.OrderNumber ?? string.Empty,
            inspection.ModelName, inspection.FabricType, inspection.Section,
            inspection.TotalQuantity, inspection.BrandaNumber, inspection.Shift,
            checkedCount, defectiveCount, items, defectiveCount, totalPercent,
            inspection.IsFinished, inspection.Result, inspection.Decision,
            inspection.DurationSeconds, inspection.SupervisorNote);
    }

    // List page: newest first
    public async Task<List<InspectionRowDto>> GetAllAsync()
    {
        var inspections = await _db.Inspections.AsNoTracking()
            .Include(i => i.Order)
            .Include(i => i.OperatorUser)
            .Include(i => i.SupervisorUser)
            .OrderByDescending(i => i.Id)
            .ToListAsync();

        var ids = inspections.Select(i => i.Id).ToList();
        var rows = await _db.InspectionDefects.AsNoTracking()
            .Where(x => ids.Contains(x.InspectionId))
            .Include(x => x.Defect)
            .ToListAsync();

        return inspections.Select(i =>
        {
            var mine = rows.Where(x => x.InspectionId == i.Id).ToList();
            var checkedCount = mine.Count;
            var defective = mine.Count(x => x.Defect != null && x.Defect.IsDefect);
            var percent = checkedCount > 0 ? defective * 100.0 / checkedCount : 0;
            return new InspectionRowDto(
                i.Id, i.Order?.OrderNumber ?? string.Empty, i.ModelName, i.Section, i.Shift,
                i.OperatorUser?.FullName ?? string.Empty, i.SupervisorUser?.FullName ?? string.Empty,
                i.TotalQuantity, checkedCount, percent,
                i.Result, i.Decision, i.DurationSeconds, i.StartedAt);
        }).ToList();
    }

    private async Task<(int Checked, int Defective)> CountAsync(int inspectionId)
    {
        var checkedCount = await _db.InspectionDefects.CountAsync(x => x.InspectionId == inspectionId);
        var defective = await _db.InspectionDefects.CountAsync(x => x.InspectionId == inspectionId && x.Defect!.IsDefect);
        return (checkedCount, defective);
    }

    private async Task CheckMachineAsync(int machineId, MachineType type, string label)
    {
        var ok = await _db.Machines.AnyAsync(m => m.Id == machineId && m.MachineType == type);
        if (!ok) throw new BusinessException($"{label} machine is invalid.");
    }

    private async Task CheckPersonAsync(int userId, string groupName)
    {
        var ok = await _db.UserGroups.AnyAsync(ug => ug.UserId == userId && ug.Group!.Name == groupName);
        if (!ok) throw new BusinessException($"The selected person is not in the \"{groupName}\" group.");
    }
}
