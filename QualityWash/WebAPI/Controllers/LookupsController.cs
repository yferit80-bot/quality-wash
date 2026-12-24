using Business.Services;
using Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

// Small lists for the control page drop-downs. Any logged-in user can read them.
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LookupsController : ControllerBase
{
    private readonly UserService _users;

    public LookupsController(UserService users)
    {
        _users = users;
    }

    [HttpGet("operators")]
    public async Task<IActionResult> Operators()
        => Ok(await _users.GetGroupMembersAsync(GroupNames.MachineOperator));

    [HttpGet("supervisors")]
    public async Task<IActionResult> Supervisors()
        => Ok(await _users.GetGroupMembersAsync(GroupNames.SectionSupervisor));
}
