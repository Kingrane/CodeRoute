namespace CodeRoute.Application.Dtos;

public sealed record LessonCheckRequestDto(
    Guid TaskId,
    IReadOnlyList<string> Lines);
