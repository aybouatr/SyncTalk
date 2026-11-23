using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using System.Security.Claims;


var builder = WebApplication.CreateBuilder(args);

var profileConnection = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException(
        "ConnectionStrings:DefaultConnection is not configured.");

if (string.IsNullOrWhiteSpace(profileConnection))
{
    throw new InvalidOperationException(
        "ConnectionStrings:DefaultConnection cannot be empty.");
}

DataAccessLayerSetting.SettingDataAccessConnectionString.ConnectionString = profileConnection;

var jwtSecret = builder.Configuration["Jwt:Secret"] ?? string.Empty;
if (string.IsNullOrWhiteSpace(jwtSecret) || Encoding.UTF8.GetByteCount(jwtSecret) < 32)
{
    throw new InvalidOperationException("Jwt:Secret must be at least 32 bytes.");
}

var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret));

builder.Services.AddControllers();
builder.Services.AddAuthentication()
    .AddJwtBearer("ProfileProvisioning", options =>
    {
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                if (!context.Request.Path.StartsWithSegments("/internal/profiles"))
                {
                    context.NoResult();
                }

                return Task.CompletedTask;
            }
        };
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"]
                ?? throw new InvalidOperationException("Jwt:Issuer is not configured."),
            ValidateAudience = true,
            ValidAudience = "UserProfileProvisioning",
            ValidateLifetime = true,
            RequireExpirationTime = true,
            ValidateIssuerSigningKey = true,
            RequireSignedTokens = true,
            IssuerSigningKey = signingKey,
            ValidAlgorithms = new[] { SecurityAlgorithms.HmacSha256 },
            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("ProfileProvisioning", policy =>
    {
        policy.AddAuthenticationSchemes("ProfileProvisioning");
        policy.RequireAuthenticatedUser();
        policy.RequireClaim("scope", "profile:create");
    });
});

var app = builder.Build();

app.UseCors("StudentApiCorsPolicy");

app.UseAuthentication();

app.Use(async (context, next) =>
{
    if (!context.Request.Path.StartsWithSegments("/internal"))
    {
        string? userId = context.Request.Headers["X-Auth-User-Id"].FirstOrDefault();
        string? email = context.Request.Headers["X-User-Email"].FirstOrDefault();
        string? role = context.Request.Headers["X-User-Role"].FirstOrDefault();

        if (long.TryParse(userId, out long authStudentId) && authStudentId > 0 &&
            !string.IsNullOrWhiteSpace(email) && !string.IsNullOrWhiteSpace(role))
        {
            Claim[] claims =
            {
                new Claim(ClaimTypes.NameIdentifier, userId!),
                new Claim(ClaimTypes.Email, email),
                new Claim(ClaimTypes.Role, role)
            };
            context.User = new ClaimsPrincipal(new ClaimsIdentity(claims, "Gateway"));
        }
    }

    await next(context);
});

app.UseAuthorization();

app.MapGet("/health", () => Results.Ok(new { status = "healthy" }));

app.MapControllers();

app.Run();
