using System;
namespace FeedbackSystemAPI.Models
{
    public class Feedback
    {
        public int Id {get; set;} 
        public int ConsultantId{ get; set;}
        public Consultant? Consultant {get; set;}
        public int CuManagerId { get; set;}
        public int GtmManagerId { get; set;}
        public int Rating { get; set;}
        public string? Comments {get; set;} 
        public DateTime CreatedAt {get; set;}
        
    }
}