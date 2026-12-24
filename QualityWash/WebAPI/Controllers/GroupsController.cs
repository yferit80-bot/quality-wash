using Business.Services;
using Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = RoleNames.Admin)]
public class GroupsController : BaseCrudController<Group>
{
    public GroupsController(CrudService<Group> service) : base(service) { }

    [HttpGet]
    public Task<IActionResult> GetAll() => GetAllCore();

    [HttpGet("{id:int}")]
    public Task<IActionResult> GetById(int id) => GetByIdCore(id);

    [HttpPost]
    public Task<IActionResult> Create(Group entity) => CreateCore(entity);

    [HttpPut("{id:int}")]
    public Task<IActionResult> Update(int id, Group entity) => UpdateCore(id, entity);

    [HttpDelete("{id:int}")]
    public Task<IActionResult> Delete(int id) => DeleteCore(id);
}
