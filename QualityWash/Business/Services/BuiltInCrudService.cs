using Business.Exceptions;
using DataAccess;
using Entities;
using Microsoft.EntityFrameworkCore;

namespace Business.Services;

// CRUD for tables that have a Name (Role, Group).
// The first records (Id 1 and 2) are built-in and cannot be changed or deleted.
public class BuiltInCrudService<T> : CrudService<T> where T : BaseEntity, INamedEntity
{
    private const int LastBuiltInId = 2;

    public BuiltInCrudService(AppDbContext db) : base(db) { }

    public override async Task<T> AddAsync(T entity, int userId)
    {
        entity.Name = (entity.Name ?? string.Empty).Trim();
        await CheckNameAsync(entity.Name, 0);
        return await base.AddAsync(entity, userId);
    }

    public override async Task<T?> UpdateAsync(int id, T incoming, int userId)
    {
        if (id <= LastBuiltInId)
            throw new BusinessException("Built-in records cannot be changed.");

        incoming.Name = (incoming.Name ?? string.Empty).Trim();
        await CheckNameAsync(incoming.Name, id);
        return await base.UpdateAsync(id, incoming, userId);
    }

    public override async Task<bool> DeleteAsync(int id, int userId)
    {
        if (id <= LastBuiltInId)
            throw new BusinessException("Built-in records cannot be deleted.");
        return await base.DeleteAsync(id, userId);
    }

    private async Task CheckNameAsync(string name, int currentId)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new BusinessException("Name is required.");

        var exists = await Db.Set<T>().AnyAsync(x => x.Name == name && x.Id != currentId);
        if (exists)
            throw new BusinessException("This name already exists.");
    }
}
