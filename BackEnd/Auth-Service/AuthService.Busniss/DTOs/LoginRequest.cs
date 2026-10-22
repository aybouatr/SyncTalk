using System.ComponentModel.DataAnnotations;

namespace AuthService.Busniss.DTOs
{
    public class LoginRequest
    {
        [Required, EmailAddress, MaxLength(320)]
        public string Email { get; set; } = string.Empty;

        [Required, MaxLength(72)]
        public string Password { get; set; } = string.Empty;
    }
}
