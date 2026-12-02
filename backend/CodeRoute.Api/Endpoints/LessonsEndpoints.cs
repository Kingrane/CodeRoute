using CodeRoute.Application.Interfaces;

namespace CodeRoute.Api.Endpoints;

public static class LessonsEndpoints
{
    public static IEndpointRouteBuilder MapLessonsEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/courses/python", (ILessonsService lessons) =>
            Results.Ok(lessons.GetCourse()));

        app.MapGet("/lessons/{id:guid}", (Guid id, ILessonsService lessons) =>
        {
            var lesson = lessons.GetLesson(id);
            if (lesson is null)
            {
                return Results.NotFound(new { error = "Урок не найден" });
            }

            return Results.Ok(lesson);
        });

        return app;
    }
}
