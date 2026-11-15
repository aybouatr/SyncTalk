using System.Security.Cryptography;
using System.Text;
using BusinessLogicLayer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace StudentProfileService.Api.Controllers;

[ApiController]
[Route("internal/partners")]
[ApiExplorerSettings(IgnoreApi = true)]
[AllowAnonymous] // A dedicated service secret is checked below, not a browser JWT.
public sealed class InternalPartnersController(
    IConfiguration configuration, ILogger<InternalPartnersController> logger) : ControllerBase
{
    [HttpGet("{studentId:long}")]
    public IActionResult Get(long studentId)
    {
        var secret = configuration["SCHEDULING_PROFILE_TOKEN"];
        if (string.IsNullOrWhiteSpace(secret))
            return StatusCode(503, new { error = "Scheduling profile access is not configured." });

        var expected = Encoding.UTF8.GetBytes($"Bearer {secret}");
        var received = Encoding.UTF8.GetBytes(Request.Headers.Authorization.ToString());
        if (expected.Length != received.Length || !CryptographicOperations.FixedTimeEquals(expected, received))
            return Unauthorized();
        if (studentId <= 0 || studentId > 9007199254740991L)
            return BadRequest(new { error = "Invalid student ID." });

        try
        {
            var student = StudentService.FindSTO(studentId);
            if (student is null) return NotFound();
            // Explicit public fields only: no email, phone, birthday, or account ID.
            return Ok(new
            {
                id = student.Id,
                userName = $"{student.FirstName} {student.LastName}".Trim(),
                nationality = student.Nationality,
                pathToProfileImage = student.PathToProfileImage,
                nativeLanguage = student.NativeLanguage,
                targetLanguage = student.TargetLanguage,
                languageLevel = student.LevelTargetLanguage,
                preferredTopicsToDiscuss = student.PreferredTopicsToDiscuss,
                interest = student.Interest,
                is_online = (bool?)null, // Presence is the authority for this field.
                mutualRating = (double?)null // No stored rating is available here yet.
            });
        }
        catch (Exception exception)
        {
            logger.LogError(exception, "Could not read public profile {StudentId}", studentId);
            return StatusCode(500, new { error = "Could not retrieve partner profile." });
        }
    }
}
