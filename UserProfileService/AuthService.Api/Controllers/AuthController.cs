using BusinessLogicLayer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using StudentApi.DTOs.Auth;
using System.Threading.RateLimiting;
using System.Security.Claims;
using BusinessAuthService = BusinessLogicLayer.AuthService;
using DataAccesLayer;

namespace AuthService.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IConfiguration configuration;

    public AuthController(IConfiguration configuration)
    {
        this.configuration = configuration;
    }

    [HttpPost("login")]
    [EnableRateLimiting("AuthLimiter")]
    public IActionResult Login([FromBody] LoginRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest("Email and password are required.");
        }

        var auth = new BusinessAuthService(request, configuration);
        auth.Login();

        return auth.LoginStatus == Status.success
            ? Ok(auth.GetTokens())
            : Unauthorized("Invalid credentials.");
    }

    [AllowAnonymous]
    [HttpPost("register")]
    [EnableRateLimiting("AuthLimiter")]
    public IActionResult Register([FromBody] RegisterRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Password) || request.Password.Length < 8 ||
            string.IsNullOrWhiteSpace(request.Email) ||
            string.IsNullOrWhiteSpace(request.FirstName) ||
            string.IsNullOrWhiteSpace(request.LastName) ||
            string.IsNullOrWhiteSpace(request.NativeLanguage) ||
            string.IsNullOrWhiteSpace(request.TargetLanguage) ||
            string.IsNullOrWhiteSpace(request.LevelTargetLanguage) ||
            string.IsNullOrWhiteSpace(request.Nationality) ||
            string.IsNullOrWhiteSpace(request.PhoneNumber) ||
            !request.DateOfBirth.HasValue)
        {
            return BadRequest("Complete profile data and a password of at least 8 characters are required.");
        }

        if (!Language.GetLanguageByName(request.NativeLanguage, out LanguageDTO? nativeLanguage) ||
            !Language.GetLanguageByName(request.TargetLanguage, out LanguageDTO? targetLanguage) ||
            !LevelLanguage.GetLevelLanguageByName(request.LevelTargetLanguage, out LevelLanguageDTO? level) ||
            !Nationality.GetNationalityByName(request.Nationality, out NationalityDTO? nationality) ||
            nativeLanguage is null || targetLanguage is null || level is null || nationality is null)
        {
            return BadRequest("One or more language, level, or nationality values are invalid.");
        }

        var student = new BusinessLogicLayer.StudentService
        {
            JoinDate = DateTime.UtcNow,
            interst = request.Interest,
            PassWord = request.Password,
            PathToProfileImage = request.PathToProfileImage,
            PreferredTopicsToDiscuss = request.PreferredTopicsToDiscuss,
            Persone = new PersonDTO(
                0,
                request.FirstName,
                request.LastName,
                nativeLanguage,
                request.Email,
                request.DateOfBirth.Value,
                nationality,
                request.PhoneNumber),
            InfoTargetLanguage = new InfoTargetLanguageDTO(0, level, targetLanguage)
        };

        try
        {
            if (!student.Save())
            {
                return Conflict("A student with this email may already exist.");
            }

            return Created("/api/auth/login", new { student.Id });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(ex.Message);
        }
    }

    [HttpPost("refresh")]
    [EnableRateLimiting("AuthLimiter")]
    public IActionResult Refresh([FromBody] RefreshRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.RefreshToken))
        {
            return BadRequest("Email and refresh token are required.");
        }

        try
        {
            var auth = new BusinessAuthService(configuration, request);
            auth.RenewRefreshToken();
            return auth.LoginStatus == Status.success
                ? Ok(auth.GetTokens())
                : Unauthorized("Invalid refresh token.");
        }
        catch (InvalidOperationException)
        {
            return Unauthorized("Invalid refresh token.");
        }
    }

    [HttpPost("logout")]
    [EnableRateLimiting("AuthLimiter")]
    public IActionResult Logout([FromBody] LogoutRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.RefreshToken))
        {
            return BadRequest("Email and refresh token are required.");
        }

        try
        {
            new BusinessAuthService(request.RefreshToken, request.Email).RevokeRefreshToken();
            return NoContent();
        }
        catch (InvalidOperationException)
        {
            return Unauthorized("Invalid refresh token.");
        }
    }

    [Authorize]
    [HttpGet("/internal/verify")]
    public IActionResult Verify()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirst("sub")?.Value;
        var email = User.FindFirstValue(ClaimTypes.Email) ?? User.FindFirst("email")?.Value;
        var role = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirst("role")?.Value;

        if (string.IsNullOrWhiteSpace(userId) ||
            string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(role))
        {
            return Unauthorized();
        }

        Response.Headers["X-Auth-User-Id"] = userId;
        Response.Headers["X-Auth-User-Email"] = email;
        Response.Headers["X-Auth-User-Role"] = role;

        return NoContent();
    }
}
