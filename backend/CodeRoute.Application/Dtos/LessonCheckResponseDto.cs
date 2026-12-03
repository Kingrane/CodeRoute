namespace CodeRoute.Application.Dtos;

public sealed record LessonCheckResponseDto(
    bool Correct,
    string? Hint,
    string? Explanation,
    int PointsDelta,
    int LivesDelta);
