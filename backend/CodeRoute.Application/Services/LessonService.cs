using CodeRoute.Application.Dtos;
using CodeRoute.Application.Interfaces;
using CodeRoute.Core.Models;

namespace CodeRoute.Application.Services;

public sealed class LessonService(ILessonsRepository repository, Course course) : ILessonsService
{
    public CourseDto GetCourse()
    {
        var courseWithLessons = BuildCourse();

        var lessons = courseWithLessons.Lessons
            .Select(lesson => new LessonCardDto(
                lesson.Id,
                lesson.Order,
                lesson.Title,
                lesson.Description,
                lesson.Tasks.Count))
            .ToList();

        return new CourseDto(lessons);
    }

    public LessonDetailsDto? GetLesson(Guid id)
    {
        var lesson = repository.GetById(id);
        if (lesson is null)
        {
            return null;
        }

        var tasks = lesson.Tasks
            .Select(task => new LessonTaskDto(
                task.Id,
                task.Prompt,
                Shuffle(task.Solution)))
            .ToList();

        return new LessonDetailsDto(lesson.Id, lesson.Order, lesson.Title, tasks);
    }

    private Course BuildCourse()
    {
        var lessons = repository.GetAll()
            .OrderBy(lesson => lesson.Order)
            .ToList();

        // курс из DI — шаблон с настройками, уроки добавляем в новый объект
        return new Course
        {
            Id = course.Id,
            Title = course.Title,
            Description = course.Description,
            Lessons = lessons,
            LessonCount = lessons.Count,
        };
    }

    private static List<string> Shuffle(IReadOnlyList<string> lines)
    {
        var result = lines.ToList();
        if (result.Count < 2)
        {
            return result;
        }

        for (var i = result.Count - 1; i > 0; i--)
        {
            var j = Random.Shared.Next(i + 1);
            (result[i], result[j]) = (result[j], result[i]);
        }

        // не отдаём правильный порядок, даже если перемешивание совпало
        if (result.SequenceEqual(lines))
        {
            (result[0], result[1]) = (result[1], result[0]);
        }

        return result;
    }
}
