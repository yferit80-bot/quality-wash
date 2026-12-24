using System.Security.Claims;
using Business.Exceptions;
using Business.Models;
using Business.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

// The quality control page. Every logged-in user can use it.
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class InspectionsController : ControllerBase
{
    private readonly InspectionService _service;

    public InspectionsController(InspectionService service)
    {
        _service = service;
    }

    private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var dto = await _service.GetAsync(id);
        return dto == null ? NotFound() : Ok(dto);
    }

    [HttpPost("start")]
    public Task<IActionResult> Start(StartInspectionRequest request)
        => Run(() => _service.StartAsync(request, CurrentUserId));

    [HttpPost("{id:int}/defects")]
    public Task<IActionResult> AddDefect(int id, AddDefectRequest request)
        => Run(() => _service.AddDefectAsync(id, request.DefectId, CurrentUserId));

    [HttpDelete("{id:int}/defects/{defectId:int}")]
    public Task<IActionResult> RemoveDefect(int id, int defectId)
        => Run(() => _service.RemoveDefectAsync(id, defectId, CurrentUserId));

    [HttpPost("{id:int}/finish")]
    public Task<IActionResult> Finish(int id, FinishInspectionRequest request)
        => Run(() => _service.FinishAsync(id, request, CurrentUserId));

    // Runs a service call and turns a broken business rule into a 400 response
    private async Task<IActionResult> Run(Func<Task<InspectionDto>> action)
    {
        try
        {
            return Ok(await action());
        }
        catch (BusinessException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
