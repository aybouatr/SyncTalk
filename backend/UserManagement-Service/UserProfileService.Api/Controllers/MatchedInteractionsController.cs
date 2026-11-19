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
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public IActionResult GetAllPartnerMatchedByStudentId([FromQuery] int? count, [FromQuery] int? page, [FromQuery] int? pageSize)
        {

            if (!Request.Headers.TryGetValue("X-User-Id", out var studentIdHeader) || !long.TryParse(studentIdHeader, out long studentId))
            {
                return Unauthorized("X-User-Id header is missing or invalid.");
            }

            if (count.HasValue && count.Value > 0) 
            {
                if (!ServiceMatch_Interactions.FindAllPartnerMatchedByStudentId(studentId, count.Value, out MatchInteractionsResponseDTO? matchInteractionsResponse))
                {
                    return NoContent();
                }
                return Ok(matchInteractionsResponse);
            }
            if (page.HasValue && pageSize.HasValue && page.Value > 0 && pageSize.Value > 0)
            {
                if (!ServiceMatch_Interactions.GetMatchInteractionsByStudentId(studentId, page.Value, pageSize.Value, out MatchInteractionsResponseDTO? matchInteractionsResponse))
                {
                    return NoContent();
                }
                return Ok(matchInteractionsResponse);
            }

            return BadRequest("Invalid pagination parameters.");
    
        }

        // [Authorize(Roles = "Student")]
        [HttpPost("AddMatchInteraction")]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public IActionResult AddMatchInteraction(long PartnerStudentId)
        {

            if (!Request.Headers.TryGetValue("X-User-Id", out var headerValue) ||  !long.TryParse(headerValue, out long currentStudentId) ||
                currentStudentId <= 0)
            {
                return Unauthorized("Student ID header is missing or invalid.");
            }
           
            if (ServiceMatch_Interactions.AddMatchInteraction(currentStudentId, PartnerStudentId)) 
            {
                return Ok("Match interaction added successfully.");
            }
            else
            {
                return BadRequest("Failed to add the match interaction.");
            }
        }

        [HttpGet("GetRecentPartnersCount")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public IActionResult CountAllPArtnerMatchedByStudentId()
        {
            if (!Request.Headers.TryGetValue("X-User-Id", out var studentIdHeader) || !long.TryParse(studentIdHeader, out long studentId))
            {
                return Unauthorized("X-User-Id header is missing or invalid.");
            }

            long count = 0;
            if (!ServiceMatch_Interactions.CountAllPArtnerMatchedByStudentId(studentId, out count))
            {
                return NoContent();
            } 
            return Ok(count);
        }

        // [Authorize(Roles = "Student")]
        [HttpGet("GetPartnerById")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public IActionResult GetPartnerById(long partnerId)
        {
            if (!Request.Headers.TryGetValue("X-User-Id", out var studentIdHeader) || !long.TryParse(studentIdHeader, out long studentId))
            {
                return Unauthorized("X-User-Id header is missing or invalid.");
            }

            if (!ServiceMatch_Interactions.GetPartnerById(studentId,partnerId, out StudentPartnerDTO? matchInteraction))
            {
                return NoContent();
            }
            return Ok(matchInteraction);
        }

        // [AllowAnonymous]
        [ApiExplorerSettings(IgnoreApi = true)]
        [HttpGet("/internal/partners/{studentId:long}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public IActionResult GetAllPartnerMatchedByStudentId(long studentId)
        {
            if (studentId <= 0)
            {
                return BadRequest("Student ID must be greater than zero.");
            }

            if (!ServiceMatch_Interactions.GetAllPartnersIDByStudentId(studentId, out List<long> partnerIds))
            {
                return NoContent();
            }
            return Ok(partnerIds);
        }
    
    
        [HttpDelete("DeletePartner")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        public IActionResult DeletePartner(long partnerId)
        {
            if (!Request.Headers.TryGetValue("X-User-Id", out var studentIdHeader) || !long.TryParse(studentIdHeader, out long studentId))
            {
                return Unauthorized("X-User-Id header is missing or invalid.");
            }

            if (ServiceMatch_Interactions.DeletePartner(studentId, partnerId))
            {
                return Ok("Partner deleted successfully.");
            }
            else
            {
                return NoContent();
            }
        }

    }
}