using CodeRoute.Application.Dtos;

namespace CodeRoute.Application.Models;

public enum CheckTaskStatus
{
    Ok,
    NotFound,
    BadRequest,
}

public sealed record CheckTaskResult(
    CheckTaskStatus Status,
    LessonCheckResponseDto? Response,
    string? Error = null)
{
    public static CheckTaskResult Ok(LessonCheckResponseDto response) =>
        new(CheckTaskStatus.Ok, response);

    public static CheckTaskResult NotFound() =>
        new(CheckTaskStatus.NotFound, null);

    public static CheckTaskResult BadRequest(string error) =>
        new(CheckTaskStatus.BadRequest, null, error);
}
