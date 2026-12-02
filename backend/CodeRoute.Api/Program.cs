using CodeRoute.Api.Endpoints;
using CodeRoute.Application.Interfaces;
using CodeRoute.Application.Services;
using CodeRoute.Core.Models;
using CodeRoute.Data;

var builder = WebApplication.CreateBuilder(args);

var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? [];

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod());
});

var contentPath = builder.Configuration["Content:Path"] ?? "../../content/python";
if (!Path.IsPathRooted(contentPath))
{
    contentPath = Path.GetFullPath(Path.Combine(builder.Environment.ContentRootPath, contentPath));
}

builder.Services.AddSingleton<ILessonsRepository>(_ => new LessonsRepository(contentPath));

var course = builder.Configuration.GetSection("Course").Get<Course>()
    ?? throw new InvalidOperationException("В appsettings.json не задана секция Course.");
builder.Services.AddSingleton(course);

builder.Services.AddScoped<ILessonsService, LessonService>();

var app = builder.Build();

app.Services.GetRequiredService<ILessonsRepository>();

app.UseCors("Frontend");

app.MapGet("/", () => "Hello World!");

var api = app.MapGroup("/api");
api.MapGet("/health", () => Results.Ok(new { status = "ok" }));
api.MapLessonsEndpoints();

app.Run();
