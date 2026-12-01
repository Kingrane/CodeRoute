using System.Text.Json;
using CodeRoute.Application.Interfaces;
using CodeRoute.Core.Models;

namespace CodeRoute.Data;

public sealed class LessonsRepository : ILessonsRepository
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    private readonly IReadOnlyList<Lesson> _lessons;
    private readonly IReadOnlyDictionary<Guid, Lesson> _lessonsById;

    public LessonsRepository(string contentPath)
    {
        _lessons = Load(contentPath);
        _lessonsById = _lessons.ToDictionary(lesson => lesson.Id);
    }

    public IReadOnlyList<Lesson> GetAll() => _lessons;

    public Lesson? GetById(Guid id) =>
        _lessonsById.TryGetValue(id, out var lesson) ? lesson : null;

    private static IReadOnlyList<Lesson> Load(string contentPath)
    {
        if (!Directory.Exists(contentPath))
        {
            throw new InvalidOperationException(
                $"Папка с уроками не найдена: {contentPath}. Проверь Content:Path в appsettings.");
        }

        var files = Directory.GetFiles(contentPath, "*.json");
        if (files.Length == 0)
        {
            throw new InvalidOperationException(
                $"В папке {contentPath} нет JSON-файлов с уроками.");
        }

        var lessons = new List<Lesson>();
        var filesById = new Dictionary<Guid, string>();

        foreach (var file in files.OrderBy(path => path, StringComparer.Ordinal))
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

            if (lesson.Id == Guid.Empty)
            {
                throw new InvalidOperationException($"В файле '{file}' не указан Id урока.");
            }

            if (filesById.TryGetValue(lesson.Id, out var firstFile))
            {
                throw new InvalidOperationException(
                    $"Урок с Id {lesson.Id} уже есть в '{firstFile}' и повторяется в '{file}'.");
            }

            lesson.Tasks ??= [];
            filesById[lesson.Id] = file;
            lessons.Add(lesson);
        }

        return lessons;
    }
}
