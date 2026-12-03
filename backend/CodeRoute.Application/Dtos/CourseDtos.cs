namespace CodeRoute.Application.Dtos;

public sealed record CourseDto(IReadOnlyList<LessonCardDto> Lessons);

public sealed record LessonCardDto(
    string Id,
    int Order,
    string Title,
    string Description,
    int TaskCount);
