using System.Globalization;
using System.Data.Common;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using AuthService.Busniss.DTOs;
using AuthService.Busniss.Settings;
using AuthService.Data.DTOs;
using AuthService.Data.Entities;
using Microsoft.IdentityModel.Tokens;

namespace AuthService.Busniss.Services
{
    public class AuthenticationService
    {
        public static async Task<RegistrationResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default)
        {
            await using (PendingRegistration pending = await AuthStudent.BeginRegistrationAsync(
                NormalizeEmail(request.Email), BCrypt.Net.BCrypt.HashPassword(request.Password), cancellationToken))

            {
                if (pending.Student.RegistrationCompleted || !VerifyPassword(request.Password, pending.Student.PasswordHash))
                {
                    throw new RegistrationException(409, "An account with this email already exists.");
                }

                
                string serviceToken = GenerateJwtToken(pending.Student, "UserProfileProvisioning", "profile:create");

                long profileId = await ProfileRegistrationClient.CreateAsync(request, serviceToken);

                try
                {
                    await pending.CompleteAsync();
                }
                catch (Exception error) when (error is DbException || error is TimeoutException || error is OperationCanceledException)
                {
                    throw new RegistrationException(503, "Registration could not be confirmed. Retry with the same email and password.");
                }

                return new RegistrationResponse(pending.Student.Id, profileId);
            }
        }

        public static async Task<AuthStudentDTO?> GetUserByEmailAsync(string email, CancellationToken cancellationToken = default)
        {
            return await AuthStudent.FindByEmailAsync(NormalizeEmail(email), cancellationToken);
        }

        public static async Task<TokenResponse?> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
        {
            AuthStudentDTO? student = await AuthStudent.FindByEmailAsync(NormalizeEmail(request.Email), cancellationToken);

            if (student == null || !student.RegistrationCompleted || !VerifyPassword(request.Password, student.PasswordHash))
            {
                return null;
            }

            return await IssueTokensAsync(student, null, cancellationToken);
        }

        public static async Task<TokenResponse?> RefreshAsync(RefreshRequest request, CancellationToken cancellationToken = default)
        {
            AuthStudentDTO? student = await AuthStudent.FindByEmailAsync(NormalizeEmail(request.Email), cancellationToken);

            if (student == null || !student.RegistrationCompleted)
            {
                return null;
            }

            return await IssueTokensAsync(student, HashToken(request.RefreshToken), cancellationToken);
        }

        public static async Task<bool> LogoutAsync(LogoutRequest request, CancellationToken cancellationToken = default)
        {
            AuthStudentDTO? student = await AuthStudent.FindByEmailAsync(NormalizeEmail(request.Email), cancellationToken);

            if (student == null)
            {
                return false;
            }

            return await RefreshToken.RevokeAsync(student.Id, HashToken(request.RefreshToken), cancellationToken);
        }

        public static async Task<bool> ChangePasswordAsync(long studentId, string email, ChangePasswordRequest request, CancellationToken cancellationToken = default)
        {
            AuthStudentDTO? student = await AuthStudent.FindByEmailAsync(NormalizeEmail(email), cancellationToken);

            if (student == null || student.Id != studentId || !VerifyPassword(request.OldPassword, student.PasswordHash))
            {
                return false;
            }

            return await AuthStudent.ChangePasswordAsync(studentId, student.PasswordHash,
                BCrypt.Net.BCrypt.HashPassword(request.NewPassword), cancellationToken);
        }

        private static async Task<TokenResponse?> IssueTokensAsync(AuthStudentDTO student, string? expectedTokenHash, CancellationToken cancellationToken)
        {
            if (AuthSettings.RefreshTokenDays <= 0)
            {
                throw new InvalidOperationException("Jwt:RefreshTokenDays must be greater than zero.");
            }

            string accessToken = GenerateJwtToken(student);
            string refreshToken = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));
            bool saved = await RefreshToken.ReplaceAsync(student.Id, student.PasswordHash, HashToken(refreshToken),
                DateTime.UtcNow.AddDays(AuthSettings.RefreshTokenDays), expectedTokenHash, cancellationToken);

            if (!saved)
            {
                return null;
            }

            return new TokenResponse(accessToken, refreshToken);
        }

        private static string GenerateJwtToken(AuthStudentDTO student, string? audience = null, string? scope = null)
        {
            if (AuthSettings.AccessTokenMinutes <= 0)
            {
                throw new InvalidOperationException("Jwt:AccessTokenMinutes must be greater than zero.");
            }

            using (RSA rsa = RSA.Create())
            {
                rsa.ImportFromPem(File.ReadAllText(AuthSettings.PrivateKeyPath));

                RsaSecurityKey key = new RsaSecurityKey(rsa);
                key.KeyId = AuthSettings.KeyId;

                SigningCredentials credentials = new SigningCredentials(key, SecurityAlgorithms.RsaSha256);
                
                credentials.CryptoProviderFactory = new CryptoProviderFactory
                {
                    CacheSignatureProviders = false
                };

                List<Claim> claims = new List<Claim>();

                claims.Add(new Claim(JwtRegisteredClaimNames.Sub, student.Id.ToString(CultureInfo.InvariantCulture)));
                claims.Add(new Claim(JwtRegisteredClaimNames.Email, student.Gmail));
                claims.Add(new Claim("role", "Student"));
                claims.Add(new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString("N")));

                int lifetimeMinutes = AuthSettings.AccessTokenMinutes;

                if (scope != null)
                {
                    claims.Add(new Claim("scope", scope));
                    lifetimeMinutes = 2;
                }

                if (audience == null)
                {
                    audience = AuthSettings.Audience;
                }

                DateTime now = DateTime.UtcNow;
                JwtSecurityToken token = new JwtSecurityToken(
                    issuer: AuthSettings.Issuer,
                    audience: audience,
                    claims: claims,
                    notBefore: now,
                    expires: now.AddMinutes(lifetimeMinutes),
                    signingCredentials: credentials);

                return new JwtSecurityTokenHandler().WriteToken(token);
            }
        }

        private static string NormalizeEmail(string email)
        {
            return email.Trim().ToLowerInvariant();
        }

        private static string HashToken(string token)
        {
            return Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
        }

        // public static async 

        private static bool VerifyPassword(string password, string hash)
        {
            if (Encoding.UTF8.GetByteCount(password) > 72)
            {
                return false;
            }

            try
            {
                return BCrypt.Net.BCrypt.Verify(password, hash);
            }
            catch (BCrypt.Net.SaltParseException)
            {
                return false;
            }
        }
    }
}
