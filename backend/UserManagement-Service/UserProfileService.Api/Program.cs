using Microsoft.OpenApi.Models;
using Microsoft.IdentityModel.Tokens;
using System.Security.Cryptography;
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

builder.Services.AddControllers();
builder.Services.AddAuthentication("Gateway")

    .AddJwtBearer("Gateway", options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"]
                ?? throw new InvalidOperationException("Jwt:Issuer is not configured."),
            ValidateAudience = true,
            ValidAudience = builder.Configuration["Jwt:Audience"]
                ?? throw new InvalidOperationException("Jwt:Audience is not configured."),
            ValidateLifetime = true,
            RequireExpirationTime = true,
            ValidateIssuerSigningKey = true,
            RequireSignedTokens = true,
            IssuerSigningKey = LoadPublicSigningKey(builder.Configuration),
            ValidAlgorithms = new[] { SecurityAlgorithms.RsaSha256 },
            ClockSkew = TimeSpan.Zero
        };
    })
    .AddJwtBearer("ProfileProvisioning", options =>
    {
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
            IssuerSigningKey = LoadPublicSigningKey(builder.Configuration),
            ValidAlgorithms = new[] { SecurityAlgorithms.RsaSha256 },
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

builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Paste the accessToken returned by login, without the Bearer prefix."
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

builder.Services.AddCors(options =>
{
    options.AddPolicy("StudentApiCorsPolicy", policy =>
    {
        policy
            .WithOrigins(
                "https://localhost:7215",
                "http://localhost:3000",
                "http://localhost:5002"
            )
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "User profiles");
        options.SwaggerEndpoint("/swagger/auth/v1/swagger.json", "Authentication");
    });
}

// app.UseHttpsRedirection();

app.UseCors("StudentApiCorsPolicy");

app.UseAuthentication();

// The private profile API receives these identity headers from the gateway,
// which replaces them with claims verified by AuthService. Internal routes
// authenticate only their explicitly configured service JWT scheme.

app.Use(async (context, next) =>
{
    if (!context.Request.Path.StartsWithSegments("/internal"))
    {
        string? userId = context.Request.Headers["X-User-Auth-Id"].FirstOrDefault();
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

app.MapControllers();

app.Run();

static RsaSecurityKey LoadPublicSigningKey(IConfiguration configuration)
{
    var path = configuration["Jwt:PublicKeyPath"]
        ?? throw new InvalidOperationException("Jwt:PublicKeyPath is not configured.");
    using var rsa = RSA.Create();
    rsa.ImportFromPem(File.ReadAllText(path));
    return new RsaSecurityKey(rsa.ExportParameters(false))
    {
        KeyId = configuration["Jwt:KeyId"]
    };
}

