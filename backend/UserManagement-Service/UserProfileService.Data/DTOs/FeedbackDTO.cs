namespace DataAccesLayer
{
    public class FeedbackDTO
    {
        public string? Content { get; set; }

        public FeedbackDTO(string? content)
        {
            Content = content;
        }
    }
}
