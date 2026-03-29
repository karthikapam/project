using Microsoft.AspNetCore.Mvc;
using FeedbackSystemAPI.Data;
using FeedbackSystemAPI.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace FeedbackSystemAPI.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class FeedbackController : ControllerBase
    {
        private readonly AppDbContext _context;
        public FeedbackController(AppDbContext context)
        {
            _context=context;
        }

        private int? GetCurrentUserId()
        {
            var idClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (int.TryParse(idClaim, out var userId))
            {
                return userId;
            }

            return null;
        }

        private IQueryable<object> BuildFeedbackQuery()
        {
            return from feedback in _context.Feedbacks
                   join consultant in _context.Consultants on feedback.ConsultantId equals consultant.Id
                   join gtmUser in _context.Users on feedback.GtmManagerId equals gtmUser.Id into gtmUsers
                   from gtmUser in gtmUsers.DefaultIfEmpty()
                   select new
                   {
                       id = feedback.Id,
                       consultantId = consultant.Id,
                       consultantName = consultant.Name,
                       country = consultant.Country,
                       cuManagerId = feedback.CuManagerId,
                       gtmManagerId = feedback.GtmManagerId,
                       gtmManagerEmail = gtmUser != null ? gtmUser.Email : string.Empty,
                       rating = feedback.Rating,
                       comments = feedback.Comments,
                       createdAt = feedback.CreatedAt
                   };
        }

        
        [HttpPost]
        [Authorize(Roles = "GTM")]
        public IActionResult AddFeedback([FromBody] FeedbackDto dto)
        {
           var userId = GetCurrentUserId();
           if (userId == null)
           {
               return Unauthorized("Invalid token");
           }

           var consultant = _context.Consultants.FirstOrDefault(c => c.Id == dto.ConsultantId);
           if (consultant == null)
           {
               return NotFound("Consultant not found");
           }

           var feedback = new Feedback
           {
                ConsultantId = dto.ConsultantId,
                CuManagerId = consultant.CuManagerId,
                GtmManagerId = userId.Value,
                Rating = dto.Rating,
                Comments = dto.Comments,
                CreatedAt = DateTime.Now
            };

            _context.Feedbacks.Add(feedback);
            _context.SaveChanges();

            return Ok(feedback);
        }
        [HttpGet]
        [Authorize(Roles = "CU,GTM")]
        public IActionResult GetAllFeedback()
        {
            var feedbacks = BuildFeedbackQuery()
                .OrderByDescending(f => EF.Property<DateTime>(f, "createdAt"))
                .ToList();

            return Ok(feedbacks);
        }

        [HttpGet("gtm/{gtmManagerId}")]
        [Authorize(Roles = "GTM")]
        public IActionResult GetFeedbackByGtm(int gtmManagerId)
        {
            var userId = GetCurrentUserId();
            if (userId == null || userId != gtmManagerId)
            {
                return Forbid();
            }

            var feedbacks = BuildFeedbackQuery()
                .Where(f => EF.Property<int>(f, "gtmManagerId") == gtmManagerId)
                .OrderByDescending(f => EF.Property<DateTime>(f, "createdAt"))
                .ToList();

            return Ok(feedbacks);
        }

        [HttpGet("cu/{cuManagerId}")]
        [Authorize(Roles = "CU")]
        public IActionResult GetFeedbackByCu(int cuManagerId)
        {
            var userId = GetCurrentUserId();
            if (userId == null || userId != cuManagerId)
            {
                return Forbid();
            }

            var feedbacks = BuildFeedbackQuery()
                .Where(f => EF.Property<int>(f, "cuManagerId") == cuManagerId)
                .OrderByDescending(f => EF.Property<DateTime>(f, "createdAt"))
                .ToList();

            return Ok(feedbacks);
        }
        }
}
