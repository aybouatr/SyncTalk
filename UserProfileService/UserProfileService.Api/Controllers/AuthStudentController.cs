using Microsoft.AspNetCore.Mvc;
using System.Linq;
using BusinessLogicLayer;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Text;
using Microsoft.Extensions.Configuration;
using IConfiguration = Microsoft.Extensions.Configuration.IConfiguration;



public class AuthController : ControllerBase
{

    
    [HttpPost("loginStudent")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public IActionResult Login([FromBody] loginRequest loginRequest)
    {
        // Validate the login request
        if (string.IsNullOrEmpty(loginRequest.Email) || string.IsNullOrEmpty(loginRequest.Password))
        {
            return BadRequest("Email and password are required.");
        }
        try
        {
            var configuration = new ConfigurationBuilder()
            .AddJsonFile("appsettings.json")
            .Build();
            
            LoginStudent loginStudent = new LoginStudent(loginRequest, configuration);

            loginStudent.Login();
            if (loginStudent.LoginStatus == Status.success)
            {
            
                var token = loginStudent.GenerateJwtToken();

                return Ok(new { Token = token });
            }

        }catch (Exception ex)
        {
            return StatusCode(500, ex.Message);
        }
        return Unauthorized("Invalid credentials");

    }

    

}