using System.Security.Claims;
using Business.Exceptions;
using Business.Services;
using Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace WebAPI.Controllers;

// Shared helper logic. Each real controller decides its own routes and allowed roles.
public abstract class BaseCrudController<T> : ControllerBase where T : BaseEntity
{
    private readonly CrudService<T> _service;

    protected BaseCrudController(CrudService<T> service)
    {
        _service = service;
    }

    // Id of the logged-in user (comes from the JWT token)
    protected int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    protected async Task<IActionResult> GetAllCore()
    {
        return Ok(await _service.GetAllAsync());
    }

    protected async Task<IActionResult> GetByIdCore(int id)
    {
        var entity = await _service.GetByIdAsync(id);
        if (entity == null) return NotFound();
        return Ok(entity);
    }

    protected async Task<IActionResult> CreateCore(T entity)
    {
        try
        {
            return Ok(await _service.AddAsync(entity, CurrentUserId));
        }
        catch (BusinessException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (DbUpdateException)
        {
            return BadRequest(new { message = "The data is invalid or conflicts with an existing record." });
        }
    }

    protected async Task<IActionResult> UpdateCore(int id, T entity)
    {
        try
        {
            var updated = await _service.UpdateAsync(id, entity, CurrentUserId);
            if (updated == null) return NotFound();
            return Ok(updated);
        }
        catch (BusinessException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (DbUpdateException)
        {
            return BadRequest(new { message = "The data is invalid or conflicts with an existing record." });
        }
    }

    protected async Task<IActionResult> DeleteCore(int id)
    {
        try
        {
            var deleted = await _service.DeleteAsync(id, CurrentUserId);
            if (!deleted) return NotFound();
            return NoContent();
        }
        catch (BusinessException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
