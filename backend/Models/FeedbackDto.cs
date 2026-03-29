namespace FeedbackSystemAPI.Models
{
    public class FeedbackDto
    {
        public int ConsultantId { get; set; }
        public int Rating { get; set; }
        public string? Comments { get; set; }
    }
}