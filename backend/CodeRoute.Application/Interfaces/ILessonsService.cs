using CodeRoute.Application.Dtos;

namespace CodeRoute.Application.Interfaces;

public interface ILessonsService
{
    CourseDto GetCourse();
    LessonDetailsDto? GetLesson(Guid id);

    LessonCheckResponseDto? CheckTask(
        Guid lessonId,
        Guid taskId,
        IReadOnlyList<string> lines);
}
