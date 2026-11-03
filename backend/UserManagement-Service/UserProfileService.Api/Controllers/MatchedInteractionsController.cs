using System.Security.Claims;
using System.IdentityModel.Tokens.Jwt;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using BusinessLogicLayer;
using DataAccesLayer;
using Microsoft.AspNetCore.Authorization;


namespace NationalityController.Api.Controllers
{
    // [Authorize]
    [Route("api")]
    [ApiController]
    public class MatchInteractionsController : ControllerBase
    {
        // [Authorize(Roles = "Student")]
        [HttpGet("GetRecentPartners")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public IActionResult GetAllPartnerMatchedByStudentId(int count)
        {

            // nginx forwards AuthService's X-Auth-User-Id as X-User-Id
            if (!Request.Headers.TryGetValue("X-User-Id", out var studentIdHeader) || !long.TryParse(studentIdHeader, out long studentId))
            {
                return Unauthorized("X-User-Id header is missing or invalid.");
            }

            if (ServiceMatch_Interactions.FindAllPartnerMatchedByStudentId(studentId, count, out MatchInteractionsResponseDTO? matchInteractionsResponse))
            {
                return Ok(matchInteractionsResponse);
            }
            else
            {
                return NotFound(); 
            }
        }

        [HttpPost("AddMatchInteraction")]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public IActionResult AddMatchInteraction(long studentId, long HostStudentId)
        {
           
            if (ServiceMatch_Interactions.AddMatchInteraction(studentId, HostStudentId))
            {
                return Ok("Match interaction added successfully.");
            }
            else
            {
                return BadRequest("Failed to add the match interaction.");
            }
        }


      
    }

}