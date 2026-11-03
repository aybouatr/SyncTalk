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
        public IActionResult GetAllPartnerMatchedByStudentId([FromQuery] int? count, [FromQuery] int? page, [FromQuery] int? pageSize)
        {

            if (!Request.Headers.TryGetValue("X-User-Id", out var studentIdHeader) || !long.TryParse(studentIdHeader, out long studentId))
            {
                return Unauthorized("X-User-Id header is missing or invalid.");
            }
            // long studentId,int page,int pageSize,out List<MatchInteractionsDTO>? matchInteractions)

            if (count.HasValue && count.Value > 0)
            {
                ServiceMatch_Interactions.FindAllPartnerMatchedByStudentId(studentId, count.Value, out MatchInteractionsResponseDTO? matchInteractionsResponse);

                return Ok(matchInteractionsResponse);
            }
            if (page.HasValue && pageSize.HasValue && page.Value > 0 && pageSize.Value > 0)
            {
                ServiceMatch_Interactions.GetMatchInteractionsByStudentId(studentId, page.Value, pageSize.Value, out List<BusinessLogicLayer.MatchInteractionsResponseDTO>? matchInteractionsResponse);

                return Ok(matchInteractionsResponse);
            }

            return BadRequest("Invalid pagination parameters.");
    

            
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