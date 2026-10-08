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

        public bool SaveRefreshToken()
        {
            if (string.IsNullOrEmpty(refreshTokenHash))
            {
                return false;
            }

            var expiresAt = DateTime.UtcNow.AddDays(configuration!.GetValue<int>("Jwt:RefreshTokenDays"));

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

        private string GenerateJwtToken()
        {
            if (configuration == null)
            {
                throw new InvalidOperationException("JWT configuration is not available.");
            }

            if (LoginStatus != Status.success)
            {
                throw new InvalidOperationException("Authentication must succeed before issuing tokens.");
            }

            var privateKeyPath = configuration["Jwt:PrivateKeyPath"] ?? throw new InvalidOperationException("Jwt:PrivateKeyPath is not configured.");

            var issuer = configuration["Jwt:Issuer"] ?? throw new InvalidOperationException("Jwt:Issuer is not configured.");

            var audience = configuration["Jwt:Audience"] ?? throw new InvalidOperationException("Jwt:Audience is not configured.");

            var keyId = configuration["Jwt:KeyId"] ?? throw new InvalidOperationException("Jwt:KeyId is not configured.");

            var accessTokenMinutes = configuration.GetValue<int>("Jwt:AccessTokenMinutes");

            if (accessTokenMinutes <= 0)
            {
                throw new InvalidOperationException("Jwt:AccessTokenMinutes must be greater than zero.");
            }

            // Private key: available only inside the Auth Service.
            using var rsa = RSA.Create();

            rsa.ImportFromPem(File.ReadAllText(privateKeyPath));

            var signingKey = new RsaSecurityKey(rsa)
            {
                KeyId = keyId
            };

            var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.RsaSha256)
            {
                // This RSA instance is disposed after signing.
                CryptoProviderFactory = new CryptoProviderFactory
                {
                    CacheSignatureProviders = false
                }
            };

            var claims = new[]
            {
                new Claim( JwtRegisteredClaimNames.Sub, Id.ToString(System.Globalization.CultureInfo.InvariantCulture)),

                new Claim(JwtRegisteredClaimNames.Email, Email ?? string.Empty),

                new Claim("role", "Student"),

                new Claim( JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString("N"))
            };

            var now = DateTime.UtcNow;

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                notBefore: now,
                expires: now.AddMinutes(accessTokenMinutes),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

    }

}
