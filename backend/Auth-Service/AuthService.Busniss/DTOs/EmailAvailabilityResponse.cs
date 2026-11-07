using System.ComponentModel.DataAnnotations;

namespace AuthService.Busniss.DTOs
{
    public class EmailAvailabilityRequest
    {
        [Required, EmailAddress, MaxLength(320)]
        public string Email { get; set; } = string.Empty;

    }
}
