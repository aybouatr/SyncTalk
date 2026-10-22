using System.ComponentModel.DataAnnotations;

namespace AuthService.Busniss.DTOs
{
    public class GoogleLoginRequest
    {
        public string Token { get; set; } = string.Empty;
        
    }

}