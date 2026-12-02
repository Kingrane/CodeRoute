namespace CodeRoute.Application.Dtos;

public sealed record LessonDetailsDto(
    Guid Id,
    int Order,
    string Title,
    IReadOnlyList<LessonTaskDto> Tasks);

public sealed record LessonTaskDto(
    Guid Id,
    string Prompt,
    IReadOnlyList<string> Lines);
