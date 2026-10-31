using System.IdentityModel.Tokens.Jwt;
using BusinessLogicLayer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace StudentProfileService.Api.Controllers;

[ApiController]
[Route("internal/profiles")]
[ApiExplorerSettings(IgnoreApi = true)]
[Authorize(AuthenticationSchemes = "ProfileProvisioning", Policy = "ProfileProvisioning")]
public sealed class InternalProfilesController : ControllerBase
{
    [HttpPost]
    public IActionResult Create([FromBody] ProvisionStudentRequest request)
    {
        var accountClaim = User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;

        var email = User.FindFirst(JwtRegisteredClaimNames.Email)?.Value;

        if (!long.TryParse(accountClaim, out var authStudentId) || authStudentId <= 0 ||
            string.IsNullOrWhiteSpace(email) || email.Length > 255 || email != email.Trim().ToLowerInvariant())
            return Unauthorized();

        try
        {
            ProfileProvisioningResult result = ProfileProvisioningService.Create(authStudentId, email, request);
            
            if (result.Status == ProfileProvisioningStatus.Created)
            {
                return Created($"/api/Student/GetStudentById?id={result.Id}", new { id = result.Id });
            }
            if (result.Status == ProfileProvisioningStatus.Existing)
            {
                return Ok(new { id = result.Id });
            }
            if (result.Status == ProfileProvisioningStatus.Invalid)
            {
                return BadRequest(new { error = result.Error });
            }
            if (result.Status == ProfileProvisioningStatus.Conflict)
            {
                return Conflict(new { error = result.Error });
            }
            return StatusCode(StatusCodes.Status500InternalServerError,
                new { error = "The student profile could not be saved." });
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine($"Could not provision the student profile for auth account {authStudentId}: {exception}");
            
            return StatusCode(StatusCodes.Status500InternalServerError,
                new { error = "The student profile could not be saved." });
        }
    }
}
