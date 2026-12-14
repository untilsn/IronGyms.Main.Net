using System.Text;
using IronGyms.Api.Configuration;
using IronGyms.Api.Data;
using IronGyms.Api.Middleware;
using IronGyms.Api.Services;
using IronGyms.Api.Services.Payments;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;

var builder = WebApplication.CreateBuilder(args);

// ============================================================
// Services
// ============================================================

// Global exception handling
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

// CORS - danh sách origin đọc từ config (env Render: Cors__AllowedOrigins__0, __1...).
// Không cấu hình thì mặc định chỉ cho phép localhost:3000 (dev).
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
                     ?? new[] { "http://localhost:3000" };

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowClient", policy =>
    {
        policy
            .WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

// Controllers
// Cho phép gửi/nhận enum dạng chữ ("PayPal") thay vì chỉ chấp nhận số (1) - áp dụng cho
// TOÀN BỘ enum trong project (PaymentMethod, Gender, MembershipStatus...), dễ đọc/dễ test hơn nhiều.
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(
            new System.Text.Json.Serialization.JsonStringEnumConverter());
    });

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "Nhập JWT access token (không cần gõ chữ \"Bearer\" phía trước, Swagger tự thêm).",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT"
    });

    // Microsoft.OpenApi 2.x (kèm theo Swashbuckle 10.x) đổi cách khai security requirement:
    // OpenApiSecurityScheme không còn property "Reference" nữa - phải dùng type mới
    // OpenApiSecuritySchemeReference, và AddSecurityRequirement giờ nhận 1 delegate
    // (Func<OpenApiDocument, OpenApiSecurityRequirement>) thay vì object khởi tạo trực tiếp.
    c.AddSecurityRequirement(document => new OpenApiSecurityRequirement
    {
        [new OpenApiSecuritySchemeReference("Bearer", document)] = new List<string>()
    });
});

// Database
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("DefaultConnection")
    ));

// JWT Options
builder.Services.Configure<JwtOptions>(
    builder.Configuration.GetSection(JwtOptions.SectionName)
);

builder.Services.Configure<CloudinaryOptions>(
    builder.Configuration.GetSection(CloudinaryOptions.SectionName)
);

builder.Services.Configure<PayPalOptions>(
    builder.Configuration.GetSection(PayPalOptions.SectionName)
);

builder.Services.Configure<GoogleAuthOptions>(
    builder.Configuration.GetSection(GoogleAuthOptions.SectionName)
);

builder.Services.Configure<CheckInOptions>(
    builder.Configuration.GetSection(CheckInOptions.SectionName)
);

// Mọi chỗ cần "bây giờ" nên inject TimeProvider thay vì gọi DateTime.UtcNow - test thay bằng FakeTimeProvider.
builder.Services.AddSingleton(TimeProvider.System);

builder.Services.AddScoped<ICloudinaryService, CloudinaryService>();

// AddHttpClient thay vì "new HttpClient()" trực tiếp - tránh lỗi socket exhaustion khi gọi
// PayPal nhiều lần, và tự đăng ký luôn IPayPalClient vào DI container.
builder.Services.AddHttpClient<IPayPalClient, PayPalClient>();

// Đổi authorization code (popup Google) lấy id_token - gọi oauth2.googleapis.com.
builder.Services.AddHttpClient<IGoogleTokenVerifier, GoogleTokenVerifier>();

// Application Services
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IProfileService, ProfileService>();
builder.Services.AddScoped<IMembershipPlanService, MembershipPlanService>();
builder.Services.AddScoped<IMemberMembershipService, MemberMembershipService>();
builder.Services.AddScoped<IPaymentService, PaymentService>();
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddScoped<IProductCategoryService, ProductCategoryService>();
builder.Services.AddScoped<ICartService, CartService>();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();
builder.Services.AddScoped<ITrainerService, TrainerService>();
builder.Services.AddScoped<ITrainerAvailabilityService, TrainerAvailabilityService>();
builder.Services.AddScoped<IScheduleService, ScheduleService>();
builder.Services.AddScoped<IAdminMemberService, AdminMemberService>();
builder.Services.AddScoped<IAdminTrainerService, AdminTrainerService>();
builder.Services.AddScoped<IPlanRevenueService, PlanRevenueService>();
builder.Services.AddScoped<IAdminMembershipService, AdminMembershipService>();
builder.Services.AddScoped<ICheckInService, CheckInService>();
builder.Services.AddScoped<IAdminCheckInService, AdminCheckInService>();
builder.Services.AddScoped<IProductRevenueService, ProductRevenueService>();
builder.Services.AddScoped<IAdminScheduleService, AdminScheduleService>();

// ============================================================
// Authentication & Authorization
// ============================================================

var jwtOptions = builder.Configuration
    .GetSection(JwtOptions.SectionName)
    .Get<JwtOptions>()
    ?? throw new InvalidOperationException(
        "JWT configuration is missing."
    );

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,

            ValidIssuer = jwtOptions.Issuer,
            ValidAudience = jwtOptions.Audience,

            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtOptions.SecretKey)
            ),

            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

// ============================================================
// Build application
// ============================================================

var app = builder.Build();

// ============================================================
// Migrate + seed data
// ============================================================

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

    // Dev vẫn tự chạy "dotnet ef database update" như cũ;
    // Production (Render) tự áp migration lúc khởi động.
    if (!app.Environment.IsDevelopment())
        await db.Database.MigrateAsync();

    // Tạo tài khoản Admin đầu tiên nếu cấu hình Seed:AdminEmail / Seed:AdminPassword
    // và hệ thống chưa có Admin nào (không làm gì nếu thiếu cấu hình).
    await AdminSeeder.SeedAdminAsync(db, builder.Configuration);

    if (app.Environment.IsDevelopment())
        await DbSeeder.SeedProductsAsync(db);
}

// ============================================================
// HTTP Request Pipeline
// ============================================================

// Global exception handler - đặt đầu tiên để bắt được lỗi từ mọi middleware phía sau
app.UseExceptionHandler();

// Swagger
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// HTTPS - Render đã chuyển HTTP -> HTTPS ở lớp ngoài, chỉ cần redirect khi chạy local
if (app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

// CORS
app.UseCors("AllowClient");

app.UseStaticFiles();

// Authentication
app.UseAuthentication();

// Authorization
app.UseAuthorization();

// Health check cho Render
app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

// Controllers
app.MapControllers();

app.Run();