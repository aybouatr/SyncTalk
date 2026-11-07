using BusinessLogicLayer;
using DataAccesLayer;
using Microsoft.AspNetCore.Mvc;

namespace StudentProfileService.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LanguageController : ControllerBase
    {
        [HttpGet("GetAllLanguages")]
        [ProducesResponseType(typeof(List<LanguageDTO>), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        public IActionResult GetAllLanguages()
        {
            List<LanguageDTO> languages = LanguageService.GetAllLanguages();

            if (languages.Count == 0)
            {
                return NoContent();
            }

            return Ok(languages);
        }
    }
}
