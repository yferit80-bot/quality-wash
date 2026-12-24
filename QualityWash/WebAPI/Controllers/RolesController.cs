using Business.Services;
using Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = RoleNames.Admin)]
public class RolesController : BaseCrudController<Role>
{
    public RolesController(CrudService<Role> service) : base(service) { }

    [HttpGet]
    public Task<IActionResult> GetAll() => GetAllCore();

    [HttpGet("{id:int}")]
    public Task<IActionResult> GetById(int id) => GetByIdCore(id);

    [HttpPost]
    public Task<IActionResult> Create(Role entity) => CreateCore(entity);

    [HttpPut("{id:int}")]
    public Task<IActionResult> Update(int id, Role entity) => UpdateCore(id, entity);

    [HttpDelete("{id:int}")]
    public Task<IActionResult> Delete(int id) => DeleteCore(id);
}
