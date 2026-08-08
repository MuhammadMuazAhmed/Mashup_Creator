using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using SongMelodey.Dto;
using SongMelodey.Models;
using SongMelodey.Services;

namespace SongMelodey.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TrimClipController : ControllerBase
    {
        private readonly SongsMedleyMakerAndDjContext _db;
        private readonly ITrimService _trimService;

        public TrimClipController(SongsMedleyMakerAndDjContext db, ITrimService trimService)
        {
            _db = db;
            _trimService = trimService;
        }

      
        [HttpPost("create-from-song")]
        public async Task<IActionResult> CreateFromSong([FromBody] CreateTrimFromSongDto dto, CancellationToken ct)
        {
            if (dto == null) return BadRequest("Payload required.");
            if (dto.EndMs <= dto.StartMs) return BadRequest("EndMs must be greater than StartMs.");

            var song = await _db.Songs.FindAsync(dto.SongId);
            if (song == null) return NotFound("Song not found.");
            var res = await _trimService.TrimFromSongAsync(dto.SongId, dto.StartMs, dto.EndMs,dto.Title, ct);

            if (!res.Success) return StatusCode(500, new { message = "Trim failed", error = res.Error });


            var clip = new TrimClip
            {
                SongId = dto.SongId,
                StartMs   = dto.StartMs,    // ✅ seconds → milliseconds
                EndMs = dto.EndMs,    
                ClipName = dto.Title,
                ClipLengthMs = (int)(res.ClipLengthMs),
                FilePath = res.FilePath
            };

            _db.TrimClips.Add(clip);
            await _db.SaveChangesAsync(ct);

            return Ok(new
            {
                clip.TrimClipId,
                clip.SongId,
                clip.ClipName,
                clip.StartMs,
                clip.EndMs,
                clip.ClipLengthMs,
                clip.FilePath
            });

        }

        [HttpGet]
        public IActionResult GetTrimClip(int userId)
        {
            var clips = _db.TrimClips.Where(t => t.Song.UserId == userId).ToList();
            return Ok(clips);
        }

    
        [HttpGet("by-song/{songId}")]
        public IActionResult GetBySong(int songId)
        {
            var clips = _db.TrimClips.Where(t => t.SongId == songId);
            clips.Select(t => new {
                 t.TrimClipId,
                 t.SongId,
                 t.StartMs,
                 t.EndMs,
                 t.ClipLengthMs,
                 t.FilePath
             }).ToList();
            return Ok(clips);
        }
    }

}
