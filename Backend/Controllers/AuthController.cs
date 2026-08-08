using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SongMelodey.Models;
using SongMelodey.Dto;
using System.Linq;

namespace SongMelodey.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly SongsMedleyMakerAndDjContext db;

        public AuthController(SongsMedleyMakerAndDjContext context)
        {
            db = context;
        }

        // ✅ REGISTER
        [HttpPost("register")]
        public IActionResult Register([FromBody] RegisterDto dto)
        {
            if (dto == null)
                return BadRequest("Invalid data");

            if (db.Users.Any(u => u.UserName == dto.UserName || u.Email == dto.Email))
                return BadRequest("User already exists");

            var user = new User
            {
                UserName = dto.UserName,
                Email = dto.Email,
                Password = dto.Password // TODO: hash later
            };

            db.Users.Add(user);
            db.SaveChanges();

            return Ok(new
            {
                user.UserId,
                user.UserName,
                user.Email
            });
        }

        // ✅ LOGIN (SAFE)
        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginDto dto)
        {
            var user = db.Users.FirstOrDefault(u =>
                u.Email == dto.Email &&
                u.Password == dto.Password);

            if (user == null)
                return Unauthorized("Invalid email or password");

            return Ok(new
            {
                user.UserId,
                user.UserName,
                user.Email
            });
        }

        // ✅ GET ALL USERS (FOR SHARING)
        [HttpGet("users")]
        public IActionResult GetAllUsers()
        {
            var users = db.Users
                .Select(u => new { u.UserId, u.UserName, u.Email })
                .ToList();
            return Ok(users);
        }

        // ✅ RESET ALL (FOR TESTING)
        [HttpPost("reset-all")]
        public IActionResult ResetAll()
        {
            try
            {
                // Delete Files
                string[] dirs = { "wwwroot/songs", "wwwroot/medleys", "wwwroot/trimmed_clips" };
                foreach (var dir in dirs)
                {
                    string path = Path.Combine(Directory.GetCurrentDirectory(), dir);
                    if (Directory.Exists(path))
                    {
                        foreach (var file in Directory.GetFiles(path))
                        {
                            try { System.IO.File.Delete(file); } catch { }
                        }
                    }
                }

                // Delete DB Records
                db.MedleyClips.ExecuteDelete();
                db.TrimClips.ExecuteDelete();
                db.Medleys.ExecuteDelete();
                db.Songs.ExecuteDelete();
                db.Users.ExecuteDelete();

                return Ok("Application reset successfully.");
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
    }
}