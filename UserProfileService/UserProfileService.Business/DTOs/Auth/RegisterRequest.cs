using BusinessLogicLayer;

namespace StudentApi.DTOs.Auth;

public class RegisterRequest : StudentResponseDTO
{
    public required string Password { get; set; }
}
