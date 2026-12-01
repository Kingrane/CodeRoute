namespace CodeRoute.Core.Models;

public class Lesson
{
    public Guid Id { get; set; } = Guid.Empty;
    public int Order { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public List<LessonTask> Tasks { get; set; } = [];
}
