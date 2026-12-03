namespace CodeRoute.Core.Models;

public class LessonTask
{
    public string Id { get; set; } = string.Empty;
    public string Prompt { get; set; } = string.Empty;
    public List<string> Solution { get; set; } = [];
    public string Hint { get; set; } = string.Empty;
    public string Explanation { get; set; } = string.Empty;
}
