using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using BusinessLogicLayer;
using DataAccesLayer;

namespace NationalityController.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class NationalityController : ControllerBase
    {


        [HttpGet("GetAllNationalities")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        public IActionResult GetAllNationalities()
        {
            var nationalities = nationalitY.GetAllNationalities();
            if (nationalities == null || nationalities.Count == 0)
            {
                return NoContent(); 
            }
            return Ok(nationalities);
        }


       
    }
}