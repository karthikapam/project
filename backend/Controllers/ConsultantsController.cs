using Microsoft.AspNetCore.Mvc;
using FeedbackSystemAPI.Data;
using Microsoft.AspNetCore.Authorization;

namespace FeedbackSystemAPI.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ConsultantsController : ControllerBase
    {
        private readonly AppDbContext _context;
        public ConsultantsController (AppDbContext context)
        {
            _context=context;

        }
        [Authorize(Roles = "GTM")]
        [HttpGet]
        public IActionResult GetConsultants()
        {
            return Ok(_context.Consultants.ToList());
        }
        
    }
}