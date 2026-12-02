using CodeRoute.Application.Dtos;

namespace CodeRoute.Application.Interfaces;

public interface ILessonsService
{
    CourseDto GetCourse();
    LessonDetailsDto? GetLesson(Guid id);
}
