using Business.Services;
using Microsoft.AspNetCore.Mvc;
using WebAPI.Services;

namespace WebAPI.Controllers;

public record LoginRequest(string Username, string Password);

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _auth;
    private readonly TokenService _tokens;

    public AuthController(AuthService auth, TokenService tokens)
    {
        _auth = auth;
        _tokens = tokens;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var result = await _auth.ValidateAsync(request.Username, request.Password);
        if (result == null)
            return Unauthorized(new { message = "Invalid username or password." });

        var token = _tokens.Create(result.User, result.Roles);
        return Ok(new { token, username = result.User.Username, roles = result.Roles });
    }
}
