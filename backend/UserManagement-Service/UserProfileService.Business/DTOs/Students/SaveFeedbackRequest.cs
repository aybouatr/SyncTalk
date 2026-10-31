using System.ComponentModel.DataAnnotations;

namespace BusinessLogicLayer
{
    public class SaveFeedbackRequest
    {
        [Required]
        public string Content { get; set; } = string.Empty;
    }
}
