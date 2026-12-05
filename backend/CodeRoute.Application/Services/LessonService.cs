using CodeRoute.Application.Dtos;
using CodeRoute.Application.Interfaces;
using CodeRoute.Core.Models;

namespace CodeRoute.Application.Services;

public sealed class LessonService(ILessonsRepository repository) : ILessonsService
{
    public CourseDto GetCourse()
    {
        var lessons = repository.GetCourse().Lessons
            .Select(lesson => new LessonCardDto(
                lesson.Id,
                lesson.Order,
                lesson.Title,
                lesson.Description,
                lesson.Tasks.Count))
            .ToList();

        return new CourseDto(lessons);
    }

    public LessonDetailsDto? GetLesson(string id)
    {
        var lesson = repository.GetById(id);
        if (lesson is null)
        {
            return null;
        }

        var tasks = lesson.Tasks
            .Select(ToTaskDto)
            .ToList();

        return new LessonDetailsDto(lesson.Id, lesson.Order, lesson.Title, tasks);
    }

    private static LessonTaskDto ToTaskDto(LessonTask task) =>
        task.Kind == "code"
            // expectedOutput наружу не отдаём
            ? new LessonTaskDto(task.Id, "code", task.Prompt, task.Starter, null)
            : new LessonTaskDto(task.Id, "lines", task.Prompt, null, Shuffle(task.Solution));

public LessonCheckResponseDto? CheckTask(
    string lessonId,
    string taskId,
    IReadOnlyList<string> lines)
{
    var lesson = repository.GetById(lessonId);

    if (lesson is null)
    {
        return null;
    }

    var task = lesson.Tasks.FirstOrDefault(
        task => task.Id == taskId);

    if (task is null)
    {
        return null;
    }

    var correct = task.Solution.SequenceEqual(lines);

    if (correct)
    {
        return new LessonCheckResponseDto(
            true,
            null,
            task.Explanation,
            10,
            0);
    }

    return new LessonCheckResponseDto(
        false,
        task.Hint,
        null,
        -3,
        -1);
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
