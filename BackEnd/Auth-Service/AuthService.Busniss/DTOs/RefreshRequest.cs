using System.ComponentModel.DataAnnotations;

namespace AuthService.Busniss.DTOs
{
    public class RefreshRequest
    {
        [Required, EmailAddress, MaxLength(320)]
        public string Email { get; set; } = string.Empty;

        [Required, MaxLength(256)]
        public string RefreshToken { get; set; } = string.Empty;
    }
}
