using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using BusinessLogicLayer;
using DataAccesLayer;



namespace InterestController.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class InterestController : ControllerBase
    {
       
    

        [HttpGet("GetAllInterests")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public IActionResult GetAllInterests()
        {
            var interests = Interest.GetAllInterests();
            if (interests == null || interests.Count == 0)
            {
                return NotFound();
            }
            return Ok(interests);
        }
    
    
    }
}