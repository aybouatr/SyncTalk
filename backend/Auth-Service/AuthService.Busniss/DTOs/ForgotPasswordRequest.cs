using System.ComponentModel.DataAnnotations;

namespace AuthService.Busniss.DTOs
{
    public class ForgotPasswordRequest 
    {
        [Required, EmailAddress, MaxLength(320)]
        public string Email { get; set; } = string.Empty;

    }
}
