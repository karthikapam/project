using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Microsoft.EntityFrameworkCore;
using FeedbackSystemAPI.Data;
using Microsoft.OpenApi.Models;
using FeedbackSystemAPI.Models;


var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Feedback API",
        Version = "v1"
    });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "Enter token like: Bearer {your_token}",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "Jwt"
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
            new string[] {}
        }
    });
});

builder.Services.AddDbContext<AppDbContext>(options =>
{
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
        ?? throw new InvalidOperationException("ConnectionStrings:DefaultConnection is missing.");
    var serverVersionText = builder.Configuration["MySql:ServerVersion"] ?? "8.0.36";
    var serverVersion = ServerVersion.Parse(serverVersionText);

    options.UseMySql(connectionString, serverVersion);
});

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendDev", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173", "http://localhost:5174")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});
var jwtSettings = builder.Configuration.GetSection("Jwt");
var jwtKey = jwtSettings["Key"] ?? throw new InvalidOperationException("Jwt:Key is missing in configuration.");
var key = Encoding.UTF8.GetBytes(jwtKey);

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateIssuerSigningKey = true,
        ValidateLifetime = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidAudience = jwtSettings["Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(key)
    };
});

var app = builder.Build();
app.UseSwagger();
app.UseSwaggerUI();

app.UseCors("FrontendDev");
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

using (var scope = app.Services.CreateScope())
{
    try
    {
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        db.Database.Migrate();

        if (!db.Users.Any())
        {
            db.Users.AddRange(
                new User
                {
                    Email = "gtm@nexer.com",
                    Password = "123",
                    Role = "GTM"
                },
                new User
                {
                    Email = "cu@nexer.com",
                    Password = "123",
                    Role = "CU"
                }
            );
            db.SaveChanges();
        }

        // One-time cleanup: remove previously seeded consultant demo data
        // when no feedback exists yet, so only real data appears in UI.
        if (!db.Feedbacks.Any())
        {
            var legacySeedNames = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            {
                "Rahul Sharma",
                "Priya Verma",
                "John Doe",
                "Sarah Smith",
                "Hans Mueller",
                "Klaus Weber",
                "Emma Wilson",
                "James Brown"
            };

            var consultantNames = db.Consultants
                .Select(c => c.Name)
                .Where(name => !string.IsNullOrWhiteSpace(name))
                .ToList();

            if (consultantNames.Count > 0 && consultantNames.All(name => legacySeedNames.Contains(name!)))
            {
                db.Consultants.RemoveRange(db.Consultants);
                db.SaveChanges();
            }
        }
    }
    catch (Exception ex)
    {
        app.Logger.LogWarning(ex, "Database initialization skipped. API started without DB warmup.");
    }

}

app.Run();


