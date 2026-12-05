namespace CodeRoute.Application.Dtos;

public sealed record LessonDetailsDto(
    string Id,
    int Order,
    string Title,
    IReadOnlyList<LessonTaskDto> Tasks);

public sealed record LessonTaskDto(
    string Id,
    string Kind,
    string Prompt,
    string? Starter,
    IReadOnlyList<string>? Lines);
