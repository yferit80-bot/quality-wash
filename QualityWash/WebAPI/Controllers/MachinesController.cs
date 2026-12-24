using Business.Services;
using Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MachinesController : BaseCrudController<Machine>
{
    public MachinesController(CrudService<Machine> service) : base(service) { }

    // Everyone who is logged in can read
    [HttpGet]
    public Task<IActionResult> GetAll() => GetAllCore();

    [HttpGet("{id:int}")]
    public Task<IActionResult> GetById(int id) => GetByIdCore(id);

    // Only Admin can add, change or delete
    [HttpPost, Authorize(Roles = RoleNames.Admin)]
    public Task<IActionResult> Create(Machine entity) => CreateCore(entity);

    [HttpPut("{id:int}"), Authorize(Roles = RoleNames.Admin)]
    public Task<IActionResult> Update(int id, Machine entity) => UpdateCore(id, entity);

    [HttpDelete("{id:int}"), Authorize(Roles = RoleNames.Admin)]
    public Task<IActionResult> Delete(int id) => DeleteCore(id);
}
