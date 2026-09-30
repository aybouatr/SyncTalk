using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using BusinessLogicLayer;
using StudentApi.DTOs.Auth;
using Microsoft.AspNetCore.RateLimiting;

namespace UserProfileService.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IConfiguration configuration;

        public AuthController(IConfiguration configuration)
        {
            this.configuration = configuration;
        }


        [HttpPost("login")]
        [EnableRateLimiting("AuthLimiter")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public IActionResult Login([FromBody] LoginRequest loginRequest)
        {
            if (string.IsNullOrEmpty(loginRequest.Email) ||
                string.IsNullOrEmpty(loginRequest.Password))
            {
                return BadRequest(
                    "Email and password are required.");
            }

            try
            {
                AuthService loginStudent = new AuthService(loginRequest,configuration);

                loginStudent.Login();

                if (loginStudent.LoginStatus == Status.success)
                {
                    var token = loginStudent.GetTokens();
                    return Ok(token);
                }

                return Unauthorized(
                    "Invalid credentials.");
            }
            catch (Exception ex)
            {
                return StatusCode(
                    500,
                    ex.Message);
            }
        }


        [HttpPost("refresh")]
        [EnableRateLimiting("AuthLimiter")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public IActionResult Refresh( [FromBody] RefreshRequest request)
        {
            if (string.IsNullOrEmpty(request.Email) ||
                string.IsNullOrEmpty(request.RefreshToken))
            {
                return BadRequest(
                    "Email and refresh token are required.");
            }

            try
            {
                AuthService loginStudent =
                    new AuthService(
                        configuration,
                        request);

                loginStudent.RenewRefreshToken();

                if (loginStudent.LoginStatus == Status.success)
                {
                   
                    var token = loginStudent.GetTokens();

                    return Ok(token);
                }

                return Unauthorized(
                    "Invalid refresh token.");
            }
            catch (Exception ex)
            {
                return Unauthorized(ex.Message);
            }
        }


        [HttpPost("logout")]
        [EnableRateLimiting("AuthLimiter")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public IActionResult Logout([FromBody] LogoutRequest request)
        {
            if (string.IsNullOrEmpty(request.RefreshToken))
            {
                return BadRequest(
                    "Refresh token is required.");
            }

            try
            {
                AuthService loginStudent = new AuthService(request.RefreshToken, request.Email);

                loginStudent.RevokeRefreshToken();

                return Ok(
                    "Logged out successfully.");
            }
            catch (Exception ex)
            {
                return StatusCode(
                    500,
                    ex.Message);
            }
        }
    
    }
}