using CodeRoute.Application.Dtos;

namespace CodeRoute.Application.Interfaces;

public interface ILessonsService
{
    CourseDto GetCourse();
    LessonDetailsDto? GetLesson(string id);

    LessonCheckResponseDto? CheckTask(
        string lessonId,
        string taskId,
        IReadOnlyList<string> lines);
}
