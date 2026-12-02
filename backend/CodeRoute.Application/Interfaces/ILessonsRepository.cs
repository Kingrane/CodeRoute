using CodeRoute.Core.Models;

namespace CodeRoute.Application.Interfaces;

public interface ILessonsRepository
{
    Course GetCourse();
    Lesson? GetById(Guid id);
}
