using System.Text.RegularExpressions;
using Business.Exceptions;
using DataAccess;
using Entities;
using Entities.Enums;
using Microsoft.EntityFrameworkCore;

namespace Business.Services;

public class DefectService : CrudService<Defect>
{
    private static readonly Regex ColorRegex = new("^#[0-9A-Fa-f]{6}$");

    public DefectService(AppDbContext db) : base(db) { }

    // Defects are shown in the order that was defined
    public override async Task<List<Defect>> GetAllAsync()
        => await Db.Defects.AsNoTracking().OrderBy(x => x.Section).ThenBy(x => x.SortOrder).ThenBy(x => x.Id).ToListAsync();

    public override Task<Defect> AddAsync(Defect entity, int userId)
    {
        Validate(entity);
        return base.AddAsync(entity, userId);
    }

    public override Task<Defect?> UpdateAsync(int id, Defect incoming, int userId)
    {
        Validate(incoming);
        return base.UpdateAsync(id, incoming, userId);
    }

    private static void Validate(Defect d)
    {
        d.Name = (d.Name ?? string.Empty).Trim();
        if (d.Name.Length == 0) throw new BusinessException("Defect name is required.");
        if (d.SortOrder < 1) throw new BusinessException("Sort order must be 1 or more.");
        if (!Enum.IsDefined(typeof(Section), d.Section)) throw new BusinessException("Section is invalid.");
        if (string.IsNullOrWhiteSpace(d.ColorCode) || !ColorRegex.IsMatch(d.ColorCode))
            throw new BusinessException("Color code must look like #ff8800.");
    }
}
