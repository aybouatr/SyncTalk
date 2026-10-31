using System.ComponentModel.DataAnnotations;

namespace AuthService.Busniss.DTOs
{
    public class GoogleLoginRequest
    {
        [Required, MaxLength(10000)]
        public string Token { get; set; } = string.Empty;
        
    }

}
