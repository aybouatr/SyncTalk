using DataAccesLayer;
using System.Linq;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Text;


namespace BusinessLogicLayer
{
    public class loginRequest
    {
        public string? Email { get; set; }
        public string? Password { get; set; }

    }

    public enum Status
    {
        failed = 0,
        success = 1
    }

    public class LoginStudent
    {
        private readonly object configuration;

        public loginRequest? loginRequest; 
        public long Id { get; set; }

        public LoginStudent(loginRequest loginRequest, object configuration)
        {
            this.loginRequest = loginRequest;
            this.configuration = configuration;
            this.Id = -1;
            this.LoginStatus = Status.failed;
        }

        public Status LoginStatus { get; set; }

        public void Login()
        {
            Student.GetStudentByEmail(loginRequest?.Email, out StudentDTO? student);

            bool isPasswordValid = student != null && BCrypt.Net.BCrypt.Verify(loginRequest?.Password, student.PassWord);
            if (student != null && isPasswordValid)
            {
                this.Id = student.Id;
                this.LoginStatus = Status.success;
            }

        }

        public string GenerateJwtToken()
        {

             var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, this.Id.ToString()),
                new Claim(ClaimTypes.Email, this.loginRequest?.Email ?? string.Empty),
                new Claim(ClaimTypes.Role, "Student")
            };

                 
            var secretKey = GetSecretKey()
                ?? throw new InvalidOperationException("JWT secret key is not configured.");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));


            
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);


            // Step 6: Create the JWT token.
            // The token includes issuer, audience, claims, expiration, and signature.
            var token = new JwtSecurityToken(
                issuer: "StudentApi",
                audience: "StudentApiUsers",
                claims: claims,
                expires: DateTime.Now.AddMinutes(30),
                signingCredentials: creds
            );

            

            return new JwtSecurityTokenHandler().WriteToken(token);

        }

        private string? GetSecretKey()
        {
            var indexer = configuration.GetType().GetProperty("Item", new[] { typeof(string) });
            if (indexer == null)
            {
                throw new InvalidOperationException("Configuration does not support indexer access.");
            }

            return indexer?.GetValue(configuration, new object[] { "Jwt:SecretKey" }) as string;
        }

    }
}
