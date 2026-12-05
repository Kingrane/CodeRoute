using CodeRoute.Application.Dtos;
using CodeRoute.Application.Models;

namespace CodeRoute.Application.Interfaces;

public interface ILessonsService
{
    CourseDto GetCourse();
    LessonDetailsDto? GetLesson(string id);

    CheckTaskResult CheckTask(
        string lessonId,
        string taskId,
        IReadOnlyList<string>? lines,
        string? output);
}
