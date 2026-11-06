using System.Security.Claims;
using AuthService.Busniss.DTOs;
using AuthService.Busniss.Services;
using AuthService.Data.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace AuthService.Api.Controllers
{
    [ApiController]
    [Route("api/auth")]
    [EnableRateLimiting("AuthLimiter")]
    public class AuthController : ControllerBase
    {
        [AllowAnonymous]
        [HttpPost("register")]
        [ProducesResponseType(typeof(RegistrationResponse), StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        [ProducesResponseType(StatusCodes.Status503ServiceUnavailable)]
        public async Task<IActionResult> Register(RegisterRequest request, CancellationToken cancellationToken)
        {
            try
            {
                RegistrationResponse registration = await AuthenticationService.RegisterAsync(request, cancellationToken);

                return Created("/api/auth/login", registration);
            }
            catch (RegistrationException error)
            {
                return StatusCode(error.StatusCode, new { error = error.Message });
            }
        }

        [AllowAnonymous]
        [HttpPost("check-email")]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> CheckEmailAvailability(EmailAvailabilityRequest request, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.Email))
            {
                return BadRequest("Email is required.");
            }
            if (await AuthenticationService.IsEmailAvailableAsync(request.Email, cancellationToken))
            {
                return Ok(new { exists = false });
            }
            return Ok(new { exists = true });
        }

        [AllowAnonymous]
        [HttpPost("forgot-password")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status503ServiceUnavailable)]
        public async Task<IActionResult> ForgotPassword(ForgotPasswordRequest request, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.Email))
            {
                return BadRequest("Email is required.");
            }

            try
            {
                await AuthenticationService.ForgotPasswordAsync(request, cancellationToken);
                return Ok(new { message = "If the account exists, a verification code was sent." });
            }
            catch (RegistrationException error)
            {
                return StatusCode(error.StatusCode, new { error = error.Message });
            }
        }

        [AllowAnonymous]
        [HttpPost("verify-code")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status503ServiceUnavailable)]
        public async Task<IActionResult> ValdidCodeVerification(ValdidCodeVerificationDTOs VerCode, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(VerCode.Email) ||
                string.IsNullOrWhiteSpace(VerCode.PassWord) ||
                string.IsNullOrWhiteSpace(VerCode.VerivecationCode))
            {
                return BadRequest("Email, verification code, and password are required.");
            }

            bool res = await AuthenticationService.ValdidCodeVerification(VerCode, cancellationToken);
            if ( res)
            {
                return NoContent();
            }
            return BadRequest("Invalid Code or Password");
        }


        [AllowAnonymous]
        [HttpPost("login")]
        [ProducesResponseType(typeof(TokenResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> Login(LoginRequest request, CancellationToken cancellationToken)
        {
            TokenResponse? tokens = await AuthenticationService.LoginAsync(request, cancellationToken);
            if (tokens == null)
            {
                return Unauthorized("Invalid credentials.");
            }

            return Ok(tokens);
        }

        [AllowAnonymous]
        [HttpPost("refresh")]
        [ProducesResponseType(typeof(TokenResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> Refresh(RefreshRequest request, CancellationToken cancellationToken)
        {
            TokenResponse? tokens = await AuthenticationService.RefreshAsync(request, cancellationToken);
            if (tokens == null)
            {
                return Unauthorized("Invalid refresh token.");
            }

            return Ok(tokens);
        }

        [AllowAnonymous]
        [HttpPost("logout")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> Logout(LogoutRequest request, CancellationToken cancellationToken)
        {
            if (!await AuthenticationService.LogoutAsync(request, cancellationToken))
            {
                return Unauthorized("Invalid refresh token.");
            }

            return NoContent();
        }

        [Authorize]
        [HttpPatch("password")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> ChangePassword(ChangePasswordRequest request, CancellationToken cancellationToken)
        {
            string? email = User.FindFirstValue(ClaimTypes.Email) ?? User.FindFirstValue("email");

            if (!long.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub"), out long id) ||
                string.IsNullOrWhiteSpace(email))
            {
                return Unauthorized();
            }

            if (!await AuthenticationService.ChangePasswordAsync(id, email, request, cancellationToken))
            {
                return Unauthorized("Invalid current credentials.");
            }

            return NoContent();
        }


        [HttpPost("LoginWithGoogle")]
        [AllowAnonymous]
        [ProducesResponseType(typeof(GoogleLoginResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status503ServiceUnavailable)]
        public async Task<IActionResult> LoginWithGoogle([FromBody] GoogleLoginRequest request, CancellationToken cancellationToken)
        {
            try
            {

                GoogleLoginResponse response = await AuthenticationService.LoginByGoogleAsync(request, cancellationToken);
                return Ok(response);
            }
            catch (GoogleAuthenticationException error)
            {
                return StatusCode(error.StatusCode, new { error = error.Message });
            }
        }

        [AllowAnonymous]
        [HttpPost("RegisterWithGoogle")]
        [ProducesResponseType(typeof(RegistrationResponse), StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        [ProducesResponseType(StatusCodes.Status503ServiceUnavailable)]
        public async Task<IActionResult> RegisterWithGoogle([FromBody] GoogleRegisterRequest request, CancellationToken cancellationToken)
        {
            try
            {
                RegistrationResponse response = await AuthenticationService.RegisterByGoogleAsync(request, cancellationToken);
                return Created("/api/auth/LoginWithGoogle", response);
            }
            catch (GoogleAuthenticationException error)
            {
                return StatusCode(error.StatusCode, new { error = error.Message });
            }
            catch (RegistrationException error)
            {
                return StatusCode(error.StatusCode, new { error = error.Message });
            }
        }

        [Authorize]
        [HttpPost("LinkGoogle")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        [ProducesResponseType(StatusCodes.Status503ServiceUnavailable)]
        public async Task<IActionResult> LinkGoogle([FromBody] GoogleLoginRequest request, CancellationToken cancellationToken)
        {
            if (!long.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub"), out long id) || id <= 0)
            {
                return Unauthorized();
            }

            try
            {
                await AuthenticationService.LinkGoogleAsync(id, request, cancellationToken);
                return NoContent();
            }
            catch (GoogleAuthenticationException error)
            {
                return StatusCode(error.StatusCode, new { error = error.Message });
            }
        }


    private readonly ILogger<AuthController> _logger;

    public AuthController(ILogger<AuthController> logger /*, other deps */)
    {
        _logger = logger;
    }

    [Authorize]
    [DisableRateLimiting]
    [HttpGet("/internal/verify")]
    [ApiExplorerSettings(IgnoreApi = true)]
    public async Task<IActionResult> Verify(CancellationToken cancellationToken)
    {

        string? email = User.FindFirstValue(ClaimTypes.Email) ?? User.FindFirstValue("email");
        string? role = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role");
        string? auth_user = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(role))
        {
            _logger.LogWarning("Verify: missing email or role claim (sub={AuthUser})", auth_user);
            return Unauthorized();
        }

        long? studentId = await AuthenticationService.FindIDByEmailAsync(email, cancellationToken);
        if (studentId == null)
        {
            _logger.LogWarning("Verify: no student found for sub={AuthUser}", auth_user);
            return Unauthorized();
        }

        string userId = studentId.Value.ToString();

        _logger.LogWarning("GetRecentPartners: X-User-Id={UserId}", Request.Headers["X-User-Id"].ToString());

        Response.Headers["X-Auth-User-Id"] = auth_user ?? string.Empty;
        Response.Headers["X-User-Id"] = userId;
        Response.Headers["X-User-Email"] = email;
        Response.Headers["X-User-Role"] = role;
        return NoContent();
    }
}
}
