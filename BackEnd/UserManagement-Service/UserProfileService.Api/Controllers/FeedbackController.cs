using BusinessLogicLayer;
using DataAccesLayer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace StudentProfileService.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Student,Admin")]
    public class FeedbackController : ControllerBase
    {
        [HttpGet("{studentId}")]
        [ProducesResponseType(typeof(FeedbackDTO), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public IActionResult GetFeedbackByStudentId(int studentId)
        {
            if (studentId <= 0)
            {
                return BadRequest("Invalid student ID.");
            }

            if (!StudentService.IsExistingStudent(studentId))
            {
                return NotFound("Student not found.");
            }

            if (!StudentAccess.CanAccess(User, studentId))
            {
                return StatusCode(StatusCodes.Status403Forbidden);
            }

            FeedbackDTO? feedback = FeedbackService.GetFeedbackByStudentId(studentId);

            if (feedback == null)
            {
                return NotFound("No feedback found for this student.");
            }

            return Ok(feedback);
        }

        [HttpPut("{studentId}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public IActionResult SaveFeedback(int studentId, [FromBody] SaveFeedbackRequest request)
        {
            if (studentId <= 0)
            {
                return BadRequest("Invalid student ID.");
            }

            if (!StudentService.IsExistingStudent(studentId))
            {
                return NotFound("Student not found.");
            }

            if (!StudentAccess.CanAccess(User, studentId))
            {
                return StatusCode(StatusCodes.Status403Forbidden);
            }

            if (!FeedbackService.SaveFeedback(studentId, request.Content))
            {
                return StatusCode(StatusCodes.Status500InternalServerError,
                    "The feedback could not be saved.");
            }

            return NoContent();
        }
        
    }
}
