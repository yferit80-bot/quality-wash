using DataAccess;
using Entities;
using Microsoft.EntityFrameworkCore;

namespace Business.Services;

// Generic Create/Read/Update/Delete logic shared by all simple tables.
public class CrudService<T> where T : BaseEntity
{
    protected readonly AppDbContext Db;

    public CrudService(AppDbContext db)
    {
        Db = db;
    }

    // Child services override this to include related tables (e.g. Product -> Color)
    protected virtual IQueryable<T> Query() => Db.Set<T>();

    public virtual async Task<List<T>> GetAllAsync()
        => await Query().AsNoTracking().OrderBy(x => x.Id).ToListAsync();

    public virtual async Task<T?> GetByIdAsync(int id)
        => await Query().AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);

    public virtual async Task<T> AddAsync(T entity, int userId)
    {
        entity.Id = 0;
        entity.CreatedUserId = userId;
        entity.CreatedDate = DateTime.UtcNow;
        entity.LastUpdatedUserId = userId;
        entity.LastUpdatedDate = DateTime.UtcNow;
        entity.IsDeleted = false;

        Db.Set<T>().Add(entity);
        await Db.SaveChangesAsync();
        return entity;
    }

    public virtual async Task<T?> UpdateAsync(int id, T incoming, int userId)
    {
        var existing = await Db.Set<T>().FirstOrDefaultAsync(x => x.Id == id);
        if (existing == null) return null;

        var createdUserId = existing.CreatedUserId;
        var createdDate = existing.CreatedDate;

        incoming.Id = id;
        Db.Entry(existing).CurrentValues.SetValues(incoming);

        // Keep the audit fields correct
        existing.CreatedUserId = createdUserId;
        existing.CreatedDate = createdDate;
        existing.IsDeleted = false;
        existing.LastUpdatedUserId = userId;
        existing.LastUpdatedDate = DateTime.UtcNow;

        await Db.SaveChangesAsync();
        return existing;
    }

    // Soft delete: the row stays in the database, IsDeleted becomes true
    public virtual async Task<bool> DeleteAsync(int id, int userId)
    {
        var existing = await Db.Set<T>().FirstOrDefaultAsync(x => x.Id == id);
        if (existing == null) return false;

        existing.IsDeleted = true;
        existing.LastUpdatedUserId = userId;
        existing.LastUpdatedDate = DateTime.UtcNow;

        await Db.SaveChangesAsync();
        return true;
    }
}
