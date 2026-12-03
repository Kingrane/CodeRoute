namespace CodeRoute.Core.Models;

public class Course
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public List<Lesson> Lessons { get; set; } = [];
    public int LessonCount { get; set; }
}
