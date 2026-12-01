using CodeRoute.Core.Models;

namespace CodeRoute.Application.Interfaces;

public interface ILessonsRepository
{
    IReadOnlyList<Lesson> GetAll();
    Lesson? GetById(Guid id);
}
