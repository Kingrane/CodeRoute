using System.Text.Json;
using CodeRoute.Application.Interfaces;
using CodeRoute.Core.Models;

namespace CodeRoute.Data;

public sealed class LessonsRepository : ILessonsRepository
{
    private const string CourseFileName = "course.json";

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    private readonly Course _course;
    private readonly IReadOnlyDictionary<string, Lesson> _lessonsById;

    public LessonsRepository(string contentPath)
    {
        if (!Directory.Exists(contentPath))
        {
            throw new InvalidOperationException(
                $"Папка с уроками не найдена: {contentPath}. Проверь Content:Path в appsettings.");
        }

        var lessons = LoadLessons(contentPath);
        _course = LoadCourse(contentPath);
        _course.Lessons = lessons;
        _course.LessonCount = lessons.Count;
        _lessonsById = lessons.ToDictionary(lesson => lesson.Id);
    }

    public Course GetCourse() => _course;

    public Lesson? GetById(string id) =>
        _lessonsById.TryGetValue(id, out var lesson) ? lesson : null;

    private static Course LoadCourse(string contentPath)
    {
        var courseFile = Path.Combine(contentPath, CourseFileName);
        if (!File.Exists(courseFile))
        {
            throw new InvalidOperationException(
                $"Не найден файл курса: {courseFile}. Он должен лежать рядом с уроками.");
        }

        Course course;
        try
        {
            var json = File.ReadAllText(courseFile);
            course = JsonSerializer.Deserialize<Course>(json, JsonOptions)
                ?? throw new JsonException("Файл пустой.");
        }
        catch (JsonException ex)
        {
            throw new InvalidOperationException(
                $"Не удалось прочитать курс из файла '{courseFile}': {ex.Message}", ex);
        }

        if (string.IsNullOrWhiteSpace(course.Id))
        {
            throw new InvalidOperationException($"В файле '{courseFile}' не указан Id курса.");
        }

        if (string.IsNullOrWhiteSpace(course.Title))
        {
            throw new InvalidOperationException($"В файле '{courseFile}' не указано название курса.");
        }

        return course;
    }

    private static List<Lesson> LoadLessons(string contentPath)
    {
        var files = Directory.GetFiles(contentPath, "*.json")
            .Where(file => !string.Equals(
                Path.GetFileName(file), CourseFileName, StringComparison.OrdinalIgnoreCase))
            .OrderBy(path => path, StringComparer.Ordinal)
            .ToList();

        var lessons = new List<Lesson>();
        var filesById = new Dictionary<string, string>();

        foreach (var file in files)
        {
            Lesson lesson;
            try
            {
                var json = File.ReadAllText(file);
                lesson = JsonSerializer.Deserialize<Lesson>(json, JsonOptions)
                    ?? throw new JsonException("Файл пустой.");
            }
            catch (JsonException ex)
            {
                throw new InvalidOperationException(
                    $"Не удалось прочитать урок из файла '{file}': {ex.Message}", ex);
            }

            if (string.IsNullOrWhiteSpace(lesson.Id))
            {
                throw new InvalidOperationException($"В файле '{file}' не указан Id урока.");
            }

            if (filesById.TryGetValue(lesson.Id, out var firstFile))
            {
                throw new InvalidOperationException(
                    $"Урок с Id {lesson.Id} уже есть в '{firstFile}' и повторяется в '{file}'.");
            }

            lesson.Tasks ??= [];

            // защита от "solution": null в контенте
            foreach (var task in lesson.Tasks)
            {
                task.Solution ??= [];
            }

            filesById[lesson.Id] = file;
            lessons.Add(lesson);
        }

        return lessons.OrderBy(lesson => lesson.Order).ToList();
    }
}
