using Business.Exceptions;
using DataAccess;
using Entities;
using Microsoft.EntityFrameworkCore;

namespace Business.Services;

public class OrderService : CrudService<Order>
{
    public OrderService(AppDbContext db) : base(db) { }

    public override async Task<Order> AddAsync(Order entity, int userId)
    {
        entity.OrderNumber = (entity.OrderNumber ?? string.Empty).Trim();
        Validate(entity);

        // Deleted order numbers stay reserved too (IgnoreQueryFilters)
        var exists = await Db.Orders.IgnoreQueryFilters().AnyAsync(x => x.OrderNumber == entity.OrderNumber);
        if (exists)
            throw new BusinessException("This order number already exists.");

        return await base.AddAsync(entity, userId);
    }

    public override async Task<Order?> UpdateAsync(int id, Order incoming, int userId)
    {
        var existing = await Db.Orders.FirstOrDefaultAsync(x => x.Id == id);
        if (existing == null) return null;

        // Rule: the order number can never be changed
        if (!string.Equals(existing.OrderNumber, (incoming.OrderNumber ?? string.Empty).Trim(), StringComparison.Ordinal))
            throw new BusinessException("The order number cannot be changed.");

        incoming.OrderNumber = existing.OrderNumber;
        Validate(incoming);

        existing.ModelName = incoming.ModelName.Trim();
        existing.FabricType = incoming.FabricType.Trim();
        existing.LastUpdatedUserId = userId;
        existing.LastUpdatedDate = DateTime.UtcNow;

        await Db.SaveChangesAsync();
        return existing;
    }

    private static void Validate(Order o)
    {
        if (string.IsNullOrWhiteSpace(o.OrderNumber)) throw new BusinessException("Order number is required.");
        if (string.IsNullOrWhiteSpace(o.ModelName)) throw new BusinessException("Model name is required.");
        if (string.IsNullOrWhiteSpace(o.FabricType)) throw new BusinessException("Fabric type is required.");
    }
}
