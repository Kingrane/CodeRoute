using CodeRoute.Application.Dtos;
using CodeRoute.Application.Interfaces;
using CodeRoute.Application.Models;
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

    public CheckTaskResult CheckTask(
        string lessonId,
        string taskId,
        IReadOnlyList<string>? lines,
        string? output)
    {
        var lesson = repository.GetById(lessonId);
        if (lesson is null)
        {
            return CheckTaskResult.NotFound();
        }

        var task = lesson.Tasks.FirstOrDefault(task => task.Id == taskId);
        if (task is null)
        {
            return CheckTaskResult.NotFound();
        }

        if (task.Kind == "code")
        {
            if (output is null)
            {
                return CheckTaskResult.BadRequest("Вывод программы не передан");
            }

            var outputMatches = NormalizeOutput(output) == NormalizeOutput(task.ExpectedOutput);
            return BuildResult(outputMatches, task);
        }

        if (lines is null)
        {
            return CheckTaskResult.BadRequest("Список строк не передан");
        }

        return BuildResult(task.Solution.SequenceEqual(lines), task);
    }

    private static CheckTaskResult BuildResult(bool correct, LessonTask task) =>
        CheckTaskResult.Ok(new LessonCheckResponseDto(
            correct,
            correct ? null : task.Hint,
            correct ? task.Explanation : null,
            correct ? 10 : -3,
            correct ? 0 : -1));

    // CRLF и хвостовые пробелы не считаем различием, как и фронтенд
    private static string NormalizeOutput(string text) =>
        text.Replace("\r\n", "\n").TrimEnd();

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
