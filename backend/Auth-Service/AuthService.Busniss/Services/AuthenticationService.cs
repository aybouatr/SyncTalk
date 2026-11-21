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
using Google.Apis.Auth;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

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


                return await CompleteRegistrationAsync(pending, request);
            }
        }

        private static async Task<RegistrationResponse> CompleteRegistrationAsync(PendingRegistration pending, RegisterRequest request)
        {
            string serviceToken = GenerateJwtToken(pending.Student, "UserProfileProvisioning", "profile:create");

            long profileId = await ProfileRegistrationClient.CreateAsync(request, serviceToken);

            try
            {
                await pending.CompleteAsync();
            }
            catch (Exception error) when (error is DbException || error is TimeoutException || error is OperationCanceledException)
            {
                throw new RegistrationException(503, "Registration could not be confirmed. Retry with the same account.");
            }

            return new RegistrationResponse(pending.Student.Id, profileId);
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



        private static async Task SendVerificationCodeAsync(
        string toEmail,
        string verificationCode,
        CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(AuthSettings.EmailHost) ||
                AuthSettings.EmailPort is < 1 or > 65535 ||
                string.IsNullOrWhiteSpace(AuthSettings.EmailUsername) ||
                string.IsNullOrWhiteSpace(AuthSettings.EmailPassword) ||
                string.IsNullOrWhiteSpace(AuthSettings.EmailFrom))
            {
                throw new InvalidOperationException("EmailSettings are not configured.");
            }
    
            var message = new MimeMessage
            {
                Subject = "Your password reset code",
                Body = new TextPart("plain")
                {
                    Text = $"""
                        Hello,
    
                        Your password reset code is {verificationCode}.
    
                        This code expires in 5 minutes.
                        If you didn't request a password reset, you can ignore this email.
    
                        EffortLessLanguage Team
                        """
                }
            };
    
            message.From.Add(new MailboxAddress(
                AuthSettings.EmailFromName, AuthSettings.EmailFrom));
    
            message.To.Add(MailboxAddress.Parse(toEmail));
    
            using var client = new SmtpClient();
    
            await client.ConnectAsync(
                AuthSettings.EmailHost,
                AuthSettings.EmailPort,
                SecureSocketOptions.StartTls,
                cancellationToken);
    
            await client.AuthenticateAsync(
                AuthSettings.EmailUsername,
                AuthSettings.EmailPassword,
                cancellationToken);
    
            await client.SendAsync(message, cancellationToken);
            await client.DisconnectAsync(true, cancellationToken);
        }
        private static string GenerateNumber()
        {
            return RandomNumberGenerator.GetInt32(100000, 999999).ToString();
        }


        public static async Task ForgotPasswordAsync(ForgotPasswordRequest request, CancellationToken cancellationToken = default)
        {
            string verificationCode = GenerateNumber();
            AuthStudentDTO? student = await AuthStudent.FindByEmailAsync(NormalizeEmail(request.Email), cancellationToken);
            if (student == null || !student.RegistrationCompleted)
            {
                return;
            }

            await AuthStudent.StoreVerificationCodeAsync(student.Id, HashToken(verificationCode),
                DateTime.UtcNow.AddMinutes(5), cancellationToken);
            try
            {
                await SendVerificationCodeAsync(student.Gmail, verificationCode, cancellationToken);
            }
            catch (Exception error) when (error is not OperationCanceledException)
            {
                throw new RegistrationException(
                    503,
                    "The verification email could not be sent. Try again later.",
                    error);
            }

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

        public static async Task<bool> IsEmailAvailableAsync(string email, CancellationToken cancellationToken = default)
        {
            return await AuthStudent.FindByEmailAsync(NormalizeEmail(email), cancellationToken) == null;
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

        public static async Task<GoogleLoginResponse> LoginByGoogleAsync(GoogleLoginRequest request,
            CancellationToken cancellationToken = default)
        {
            GoogleJsonWebSignature.Payload payload = await ValidateGoogleTokenAsync(request.Token, cancellationToken);
            AuthStudentDTO? student = await AuthStudent.FindByGoogleSubjectAsync(payload.Subject, cancellationToken);

            if (student == null)
            {
                AuthStudentDTO? emailAccount = await AuthStudent.FindByEmailAsync(NormalizeEmail(payload.Email), cancellationToken);
                // A matching email is a hint to link accounts, never proof to sign in.
                return new GoogleLoginResponse(emailAccount == null, emailAccount != null,
                    NormalizeEmail(payload.Email), payload.Name);
            }

            if (!student.RegistrationCompleted)
            {
                return new GoogleLoginResponse(true, false, student.Gmail, payload.Name);
            }

            TokenResponse? tokens = await IssueTokensAsync(student, null, cancellationToken);
            if (tokens == null)
            {
                throw new GoogleAuthenticationException(401, "Sign-in could not be completed. Try again.");
            }

            return new GoogleLoginResponse(false, false, student.Gmail, payload.Name,
                tokens.AccessToken, tokens.RefreshToken);
        }

        public static async Task<RegistrationResponse> RegisterByGoogleAsync(GoogleRegisterRequest request,
            CancellationToken cancellationToken = default)
        {
            GoogleJsonWebSignature.Payload payload = await ValidateGoogleTokenAsync(request.Token, cancellationToken);

            // No Google password is requested or stored. This random password is never disclosed.
            
            string unusablePassword = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));
            string passwordHash = BCrypt.Net.BCrypt.HashPassword(unusablePassword);

            await using (PendingRegistration pending = await AuthStudent.BeginRegistrationAsync(
                NormalizeEmail(payload.Email), passwordHash, cancellationToken, payload.Subject))
            {
                if (pending.Student.RegistrationCompleted || pending.Student.GoogleSubject != payload.Subject)
                {
                    throw new GoogleAuthenticationException(409,
                        "An account already exists. Sign in normally and link Google to it.");
                }

                RegisterRequest profile = new RegisterRequest
                {
                    Email = pending.Student.Gmail,
                    FirstName = request.FirstName,
                    LastName = request.LastName,
                    DateOfBirth = request.DateOfBirth,
                    NativeLanguage = request.NativeLanguage,
                    TargetLanguage = request.TargetLanguage,
                    LevelTargetLanguage = request.LevelTargetLanguage,
                    Nationality = request.Nationality,
                    PhoneNumber = request.PhoneNumber,
                    Interest = request.Interest,
                    PathToProfileImage = request.PathToProfileImage,
                    PreferredTopicsToDiscuss = request.PreferredTopicsToDiscuss
                };

                return await CompleteRegistrationAsync(pending, profile);
            }
        }

        public static async Task LinkGoogleAsync(long accountId, GoogleLoginRequest request,
            CancellationToken cancellationToken = default)
        {
            GoogleJsonWebSignature.Payload payload = await ValidateGoogleTokenAsync(request.Token, cancellationToken);
            
            AuthStudentDTO? linked = await AuthStudent.FindByGoogleSubjectAsync(payload.Subject, cancellationToken);

            if (linked != null)
            {
                if (linked.Id == accountId && linked.RegistrationCompleted)
                {
                    return;
                }

                throw new GoogleAuthenticationException(409, "This Google account is already linked to another account.");
            }

            bool saved = await AuthStudent.LinkGoogleAsync(accountId, NormalizeEmail(payload.Email),
                payload.Subject, cancellationToken);
            if (!saved)
            {
                throw new GoogleAuthenticationException(409,
                    "Google could not be linked. Use the Google account with the same email as your completed account.");
            }
        }

        private static async Task<GoogleJsonWebSignature.Payload> ValidateGoogleTokenAsync(string token,
            CancellationToken cancellationToken)
        {
            cancellationToken.ThrowIfCancellationRequested();

            if (string.IsNullOrWhiteSpace(token) || token.Length > 10000)
            {
                throw new GoogleAuthenticationException(400, "A Google ID token is required and must be at most 10000 characters.");
            }

            if (string.IsNullOrWhiteSpace(AuthSettings.GoogleClientId))
            {
                throw new GoogleAuthenticationException(503, "Google sign-in is not configured.");
            }

            GoogleJsonWebSignature.ValidationSettings settings = new GoogleJsonWebSignature.ValidationSettings
            {
                Audience = new[] { AuthSettings.GoogleClientId }
            };

            GoogleJsonWebSignature.Payload payload;
            try
            {
                payload = await GoogleJsonWebSignature.ValidateAsync(token, settings);
            }
            catch (InvalidJwtException)
            {
                throw new GoogleAuthenticationException(401, "Invalid or expired Google ID token.");
            }
            catch (ArgumentException)
            {
                throw new GoogleAuthenticationException(401, "Invalid Google ID token.");
            }
            catch (Exception error) when (error is HttpRequestException ||
                error is TimeoutException || (error is TaskCanceledException && !cancellationToken.IsCancellationRequested))
            {
                throw new GoogleAuthenticationException(503, "Google verification is unavailable. Try again later.");
            }

            cancellationToken.ThrowIfCancellationRequested();
            
            if (!payload.AudienceAsList.Contains(AuthSettings.GoogleClientId) ||
                !payload.EmailVerified || string.IsNullOrWhiteSpace(payload.Email) || payload.Email.Length > 255 ||
                string.IsNullOrWhiteSpace(payload.Subject) || payload.Subject.Length > 255)
            {
                throw new GoogleAuthenticationException(401, "A verified Google email and account ID are required.");
            }

            return payload;
        }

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

        public static async Task<bool> ValdidCodeVerification(ValdidCodeVerificationDTOs? VerCode,CancellationToken cancellationToken)
        {
            if (VerCode == null || Encoding.UTF8.GetByteCount(VerCode.PassWord) > 72)
            {
                return false;
            }

            string passwordHash = BCrypt.Net.BCrypt.HashPassword(VerCode.PassWord);
            string codeHash = HashToken(VerCode.VerivecationCode);
            ValdidCodeVerificationDTOs verification = new ValdidCodeVerificationDTOs(
                codeHash, passwordHash, NormalizeEmail(VerCode.Email));

            return await AuthStudent.VerifyCodeChangePassWordAsync(verification, passwordHash, cancellationToken);
        }
        public static Task<long?> FindIDByEmailAsync(string email, CancellationToken cancellationToken = default)
        {
            return AuthStudent.GetIDStudentByEmailAsync(email, cancellationToken);
        }


    }
}
