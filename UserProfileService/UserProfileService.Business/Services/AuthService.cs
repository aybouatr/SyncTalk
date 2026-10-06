using DataAccesLayer;
using System.Security.Claims;
using System.Security.Cryptography;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using StudentApi.DTOs.Auth;
using Microsoft.Extensions.Configuration;
using System.Text;

namespace BusinessLogicLayer
{
    public enum Status
    {
        failed = 0,
        success = 1
    }

    public class AuthService
    {
        private readonly IConfiguration? configuration;
        public string? PassWord { get; set; }
        public string? Email { get; set; }
        public long Id { get; set; }
        private string? refreshTokenHash;

        public AuthService(LoginRequest loginRequest, IConfiguration configuration)
        {
            this.Email = loginRequest.Email;
            this.PassWord = loginRequest.Password;
            this.configuration = configuration;
            this.Id = -1;
            this.LoginStatus = Status.failed;
        }

        public AuthService(IConfiguration configuration, RefreshRequest refreshRequest)
        {
            this.configuration = configuration;
            this.Id = -1;
            this.LoginStatus = Status.failed;
            this.Email = refreshRequest.Email;
            this.refreshTokenHash = refreshRequest.RefreshToken;
        }

        public AuthService(string refreshToken, string email)
        {
            this.Email = email;
            this.refreshTokenHash = refreshToken;
            this.Id = -1;
            this.LoginStatus = Status.failed;
        }

        public Status LoginStatus { get; set; }

        public void Login()
        {
            Student.GetStudentByEmail(this.Email, out StudentDTO? student);

            bool isPasswordValid = student != null && BCrypt.Net.BCrypt.Verify(this.PassWord, student.PassWord);

            if (student != null && isPasswordValid)
            {
                this.Id = student.Id;
                this.Email = student.Person?.Email;
                this.LoginStatus = Status.success;
            }
        }

        public void RenewRefreshToken()
        {
            if (string.IsNullOrEmpty(this.Email) || string.IsNullOrEmpty(this.refreshTokenHash))
            {
                throw new InvalidOperationException("Email and refresh token are required.");
            }

            Student.GetStudentByEmail(this.Email, out StudentDTO? student);

            if (student == null)
            {
                throw new InvalidOperationException("Student not found.");
            }

            this.Id = student.Id;

            var refreshTokens = RefreshToken.GetRefreshTokensByStudentId(this.Id);

            RefreshTokenDTO? validToken = null;

            foreach (var token in refreshTokens)
            {
                if (token.RevokedAt != null)
                    continue;

                if (token.ExpiresAt <= DateTime.UtcNow)
                    continue;

                if (string.IsNullOrEmpty(token.Token_Hash))
                    continue;

                if (BCrypt.Net.BCrypt.Verify(this.refreshTokenHash, token.Token_Hash))
                {
                    validToken = token;
                    break;
                }
            }

            if (validToken == null)
            {
                throw new InvalidOperationException("Refresh token is invalid, revoked, or expired.");
            }

            if (!RefreshToken.RevokeRefreshToken(validToken.Token_Hash))
            {
                throw new Exception("Failed to revoke old refresh token.");
            }

            this.LoginStatus = Status.success;
        }

        public TokenResponse GetTokens()
        {
            var accessToken = GenerateJwtToken();
            var refreshToken = GenerateRefreshToken();

            if (!SaveRefreshToken())
            {
                throw new Exception("Failed to save refresh token.");
            }

            return new TokenResponse
            {
                AccessToken = accessToken,
                RefreshToken = refreshToken
            };
        }

        private string GenerateRefreshToken()
        {
            var bytes = new byte[64];

            using var rng = RandomNumberGenerator.Create();

            rng.GetBytes(bytes);

            var refreshToken = Convert.ToBase64String(bytes);

            this.refreshTokenHash = BCrypt.Net.BCrypt.HashPassword(refreshToken);

            return refreshToken;
        }

        private string GenerateJwtToken()
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, this.Id.ToString()),
                new Claim(ClaimTypes.Email, this.Email ?? string.Empty),
                new Claim(ClaimTypes.Role, "Student")
            };

            var secretKey = GetSecretKey() ?? throw new InvalidOperationException("JWT secret key is not configured.");

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));

            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: "StudentApi",
                audience: "StudentApiUsers",
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(configuration.GetValue<int>("Jwt:AccessTokenMinutes")),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        private string? GetSecretKey()
        {
            if (configuration == null)
            {
                throw new InvalidOperationException("JWT configuration is not available.");
            }

            return configuration["Jwt:SecretKey"];
        }

        public bool SaveRefreshToken()
        {
            if (string.IsNullOrEmpty(refreshTokenHash))
            {
                return false;
            }

            var expiresAt = DateTime.UtcNow.AddDays(configuration.GetValue<int>("Jwt:RefreshTokenDays"));

            var refreshTokenDTO = new RefreshTokenDTO(0, this.Id, refreshTokenHash, expiresAt, null);

            return RefreshToken.AddRfeshToken(refreshTokenDTO);
        }

        public void RevokeRefreshToken()
        {
            if (string.IsNullOrEmpty(refreshTokenHash))
            {
                throw new InvalidOperationException("Refresh token is required.");
            }

            Student.GetStudentByEmail(this.Email, out StudentDTO? student);

            if (student == null)
            {
                throw new InvalidOperationException("Student not found.");
            }

            var refreshTokens = RefreshToken.GetRefreshTokensByStudentId(student.Id);

            foreach (var token in refreshTokens)
            {
                if (string.IsNullOrEmpty(token.Token_Hash))
                    continue;

                if (BCrypt.Net.BCrypt.Verify(refreshTokenHash, token.Token_Hash))
                {
                    if (!RefreshToken.RevokeRefreshToken(token.Token_Hash))
                    {
                        throw new Exception("Failed to revoke refresh token.");
                    }

                    return;
                }
            }

            throw new InvalidOperationException("Refresh token not found.");
        }
    }

}
