namespace CodeRoute.Application.Dtos;

public sealed record LessonCheckRequestDto(
    string TaskId,
    IReadOnlyList<string>? Lines,
    string? Output);
