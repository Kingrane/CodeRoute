using CodeRoute.Application.Dtos;
using CodeRoute.Application.Interfaces;
using CodeRoute.Application.Models;

namespace CodeRoute.Api.Endpoints;

public static class LessonsEndpoints
{
    public static IEndpointRouteBuilder MapLessonsEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/courses/python", (ILessonsService lessons) =>
            Results.Ok(lessons.GetCourse()));

        app.MapGet("/lessons/{id}", (string id, ILessonsService lessons) =>
        {
            var lesson = lessons.GetLesson(id);
            if (lesson is null)
            {
                return Results.NotFound(new { error = "Урок не найден" });
            }

            return Results.Ok(lesson);
        });

        app.MapPost("/lessons/{id}/check",
            (string id, LessonCheckRequestDto? request, ILessonsService lessons) =>
            {
                if (request is null)
                {
                    return Results.BadRequest(new { error = "Тело запроса не передано" });
                }

                var result = lessons.CheckTask(id, request.TaskId, request.Lines, request.Output);

                return result.Status switch
                {
                    CheckTaskStatus.NotFound => Results.NotFound(
                        new { error = "Урок или задание не найдено" }),
                    CheckTaskStatus.BadRequest => Results.BadRequest(
                        new { error = result.Error }),
                    _ => Results.Ok(result.Response),
                };
            });

        return app;
    }
}
