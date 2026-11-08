using AuthService.Busniss.Settings;
using AuthService.Data.Database;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Security.Cryptography;
using System.Threading.RateLimiting;

namespace AuthService.Api
{
    public class Program
    {
        public static void Main(string[] args)
        {
            WebApplicationBuilder builder = WebApplication.CreateBuilder(args);

            SettingDataAccessConnectionString.ConnectionString = builder.Configuration.GetConnectionString("AuthConnection")
                ?? throw new InvalidOperationException("ConnectionStrings:AuthConnection is not configured.");

            AuthSettings.Issuer = builder.Configuration["Jwt:Issuer"]
                ?? throw new InvalidOperationException("Jwt:Issuer is not configured.");

            AuthSettings.Audience = builder.Configuration["Jwt:Audience"]
                ?? throw new InvalidOperationException("Jwt:Audience is not configured.");

            AuthSettings.PrivateKeyPath = builder.Configuration["Jwt:PrivateKeyPath"]
                ?? throw new InvalidOperationException("Jwt:PrivateKeyPath is not configured.");
            AuthSettings.KeyId = builder.Configuration["Jwt:KeyId"]
                ?? throw new InvalidOperationException("Jwt:KeyId is not configured.");
            AuthSettings.AccessTokenMinutes = builder.Configuration.GetValue<int>("Jwt:AccessTokenMinutes");
            AuthSettings.RefreshTokenDays = builder.Configuration.GetValue<int>("Jwt:RefreshTokenDays");
            AuthSettings.ProfileServiceBaseUrl = builder.Configuration["UserProfileService:BaseUrl"]
                ?? throw new InvalidOperationException("UserProfileService:BaseUrl is not configured.");
            // Empty configuration disables Google endpoints; password login stays available.
            AuthSettings.GoogleClientId = builder.Configuration["Google:ClientId"] ?? string.Empty;
            AuthSettings.EmailHost = builder.Configuration["EmailSettings:Host"] ?? string.Empty;
            AuthSettings.EmailPort = builder.Configuration.GetValue<int>("EmailSettings:Port", 587);
            AuthSettings.EmailUsername = builder.Configuration["EmailSettings:Username"] ?? string.Empty;
            AuthSettings.EmailPassword = builder.Configuration["EmailSettings:Password"] ?? string.Empty;
            AuthSettings.EmailFrom = builder.Configuration["EmailSettings:From"] ?? AuthSettings.EmailUsername;
            AuthSettings.EmailFromName = builder.Configuration["EmailSettings:FromName"] ?? "EffortLessLanguage";

           
            builder.Services.AddControllers();
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen(options =>
            {
                options.SwaggerDoc("v1", new OpenApiInfo { Title = "Authentication", Version = "v1" });
                options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
                {
                    Type = SecuritySchemeType.Http,
                    Scheme = "bearer",
                    BearerFormat = "JWT",
                    Description = "Paste the accessToken returned by login, without the Bearer prefix."
                });
                options.AddSecurityRequirement(new OpenApiSecurityRequirement
                {
                    {
                        new OpenApiSecurityScheme
                        {
                            Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
                        },
                        Array.Empty<string>()
                    }
                });
            });

            builder.Services.AddRateLimiter(options =>
            {
                options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
                options.AddPolicy("AuthLimiter", context =>
                {
                    string partitionKey = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";

                    return RateLimitPartition.GetFixedWindowLimiter(partitionKey, key =>
                    {
                        return new FixedWindowRateLimiterOptions
                        {
                            PermitLimit = builder.Configuration.GetValue("RateLimiting:AuthPermitLimit", 15),
                            Window = TimeSpan.FromMinutes(1),
                            QueueLimit = 0
                        };
                    });
                });
            });

            builder.Services.AddAuthorization();

            builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                .AddJwtBearer(options =>
                {
                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidIssuer = AuthSettings.Issuer,
                        ValidateAudience = true,
                        ValidAudience = AuthSettings.Audience,
                        ValidateLifetime = true,
                        ValidateIssuerSigningKey = true,
                        IssuerSigningKey = LoadPublicSigningKey(builder.Configuration),
                        RequireSignedTokens = true,
                        ValidAlgorithms = new[] { SecurityAlgorithms.RsaSha256 },
                        ClockSkew = TimeSpan.Zero
                    };
                });

            WebApplication app = builder.Build();

            if (app.Environment.IsDevelopment())
            {
                app.UseSwagger();
                app.UseSwaggerUI();
            }

            app.UseRouting();
            app.UseRateLimiter();
            // builder.Services.AddScoped<EmailService>();
            app.UseAuthentication();
            app.UseAuthorization();
            app.MapGet("/health", () => Results.Ok(new { status = "healthy" }));
            app.MapControllers();

            app.Run();
        }

        private static RsaSecurityKey LoadPublicSigningKey(IConfiguration configuration)
        {
            string publicKeyPath = configuration["Jwt:PublicKeyPath"]
                ?? throw new InvalidOperationException("Jwt:PublicKeyPath is not configured.");

            if (!File.Exists(publicKeyPath))
            {
                throw new InvalidOperationException($"JWT public key was not found: {publicKeyPath}");
            }

            using (RSA rsa = RSA.Create())
            {
                rsa.ImportFromPem(File.ReadAllText(publicKeyPath));

                RsaSecurityKey key = new RsaSecurityKey(rsa.ExportParameters(false));
                key.KeyId = AuthSettings.KeyId;
                return key;
            }
        }
    }
}
