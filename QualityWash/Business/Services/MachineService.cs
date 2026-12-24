using Business.Exceptions;
using DataAccess;
using Entities;
using Entities.Enums;

namespace Business.Services;

public class MachineService : CrudService<Machine>
{
    public MachineService(AppDbContext db) : base(db) { }

    public override Task<Machine> AddAsync(Machine entity, int userId)
    {
        Validate(entity);
        return base.AddAsync(entity, userId);
    }

    public override Task<Machine?> UpdateAsync(int id, Machine incoming, int userId)
    {
        Validate(incoming);
        return base.UpdateAsync(id, incoming, userId);
    }

    private static void Validate(Machine m)
    {
        m.Name = (m.Name ?? string.Empty).Trim();
        if (m.Name.Length == 0) throw new BusinessException("Machine name is required.");
        if (!Enum.IsDefined(typeof(MachineType), m.MachineType))
            throw new BusinessException("Machine type is invalid (Washing, Drying or Squeezing).");
    }
}
