using Microsoft.AspNetCore.Mvc;
using SongMelodey.Dto;
using SongMelodey.Models;
using SongMelodey.Services;

namespace SongMelodey.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SongController : ControllerBase
    {
        private readonly SongsMedleyMakerAndDjContext _db;
        private readonly IWebHostEnvironment _env;
        private readonly FFprobeService _ffprobeService;

        public SongController(
            SongsMedleyMakerAndDjContext db,
            IWebHostEnvironment env,
            FFprobeService ffprobeService)
        {
            _db = db;
            _env = env;
            _ffprobeService = ffprobeService;
        }

        [HttpGet]
        public IActionResult GetAllSongs(int userId)
        {
            return Ok(_db.Songs.Where(s => s.UserId == userId).ToList());
        }

        [HttpGet("{id}")]
        public IActionResult GetSong(int id)
        {
            var song = _db.Songs.Find(id);
            if (song == null)
            {
                return NotFound();
            }
            return Ok(song);


        }
        //  [HttpPost("add")]
        ////  public async Task<IActionResult> AddSong([])


        //  public async Task<IActionResult> AddSong([FromForm] SongCreateDto dto)
        //  {
        //      if()



        [HttpPost("add")]
        public async Task<IActionResult> addSongs([FromForm] SongCreateDto dto)
        {
            if (dto.File == null)
            {
                return BadRequest("file is required");
            }
            string root = _env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
            string folder = Path.Combine(root, "songs");
            if (!Directory.Exists(folder))
            {
                Directory.CreateDirectory(folder);
            }
            string fileName = Guid.NewGuid() + Path.GetExtension(dto.File.FileName);
            string filePath = Path.Combine(folder, fileName);
            using (var stream = System.IO.File.Create(filePath))
            {
                await dto.File.CopyToAsync(stream);
            }
            int durationMs = (int)await _ffprobeService.GetAudioDurationMsAsync(filePath);

            var song = new Song
            {
                ThemeId = dto.ThemeId,
                SongTitle = dto.SongTitle,
                ArtistName = dto.ArtistName,
                DurationMs = durationMs,
                MovieName = dto.MovieName,
                UserId = dto.UserId,
                FilePath = "/songs/" + fileName
            };

            _db.Songs.Add(song);
            await _db.SaveChangesAsync();

            return Ok(song);
        }
        [HttpGet("search")]
        public IActionResult SearchSongs(
           int userId,
           string? title,
           string? artist,
           string? movie)
        {
            var query = _db.Songs.Where(s => s.UserId == userId).AsQueryable();

            if (!string.IsNullOrWhiteSpace(title))
                query = query.Where(s =>
                    s.SongTitle.Contains(title));

            if (!string.IsNullOrWhiteSpace(artist))
                query = query.Where(s =>
                    s.ArtistName.Contains(artist));

            if (!string.IsNullOrWhiteSpace(movie))
                query = query.Where(s =>
                    s.MovieName.Contains(movie));
            
            var result = query.ToList();

            return Ok(result);
        }
    }
}

