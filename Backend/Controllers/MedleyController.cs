using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SongMelodey.Models;
using SongMelodey.Services;
using SongMelodey.Dto;

namespace SongMelodey.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MedleyController : ControllerBase
    {
        private readonly SongsMedleyMakerAndDjContext _db;
        private readonly IMedleyService _medleyService;

        public MedleyController(SongsMedleyMakerAndDjContext context, IMedleyService medleyService)
        {
            _db = context ?? throw new ArgumentNullException(nameof(context));
            _medleyService = medleyService ?? throw new ArgumentNullException(nameof(medleyService));
        }

        [HttpPost("Export/{medleyId}")]
        public async Task<IActionResult> ExportMedley(int medleyId, CancellationToken ct)
        {
            var result = await _medleyService.GenerateMedleyAsync(medleyId, ct);

            if (!result.Success)
            {
                return BadRequest(new { success = false, error = result.Error });
            }

            return Ok(new { success = true, filePath = result.FilePath, totalDurationMs = result.TotalDurationMs });
        }

        // ✅ CREATE MEDLEY
        [HttpPost("create")]
        public IActionResult CreateMedley([FromBody]CreateMedleyDto dto)
        {
            if (!_db.Users.Any(u => u.UserId == dto.UserId))
                return BadRequest("Invalid UserId");

            var medley = new Medley
            {
                MedleyName = dto.MedleyName,
                UserId = dto.UserId,
                ComposerName = dto.ComposerName,
                Category = dto.Category ?? "General",

                IsFinal = false,
                ClipCount = 0
            };

            _db.Medleys.Add(medley);
            _db.SaveChanges();

            return Ok(medley);
        }

        // ✅ GET MEDLEY BY ID
        [HttpGet("{id}")]
        public IActionResult GetMedley(int id)
        {
            var medley = _db.Medleys
                .Where(m => m.MedleyId == id)
                .Select(m => new
                {
                    m.MedleyId,
                    m.MedleyName,
                    m.ComposerName,
                    m.Category,
                    m.IsFinal,
                    m.ClipCount,
                    m.TotalDurationMs,

                })
                .FirstOrDefault();

            if (medley == null)
                return NotFound("Medley not found");

            return Ok(medley);
        }

        [HttpGet]
        public IActionResult GetAllMedleys(int userId)
        {
            var medleys = _db.Medleys
                .Where(m => m.UserId == userId)
                .Select(m => new
                {
                    m.MedleyId,
                    m.MedleyName,
                    m.ComposerName,
                    m.Category,
                    m.IsFinal,
                    m.ClipCount,
                    m.TotalDurationMs,
                    m.OutputFilePath
                })
                .ToList();

            return Ok(medleys);
        }

        // ✅ GET FULL MEDLEY WITH CLIPS (FOR EDITING)
        [HttpGet("{id}/full")]
        public IActionResult GetFullMedley(int id)
        {
            var medley = _db.Medleys
                .Include(m => m.MedleyClips)
                    .ThenInclude(mc => mc.TrimClip)
                        .ThenInclude(tc => tc.Song)
                .Where(m => m.MedleyId == id)
                .Select(m => new
                {
                    m.MedleyId,
                    m.MedleyName,
                    m.ComposerName,
                    m.Category,
                    Clips = m.MedleyClips.OrderBy(mc => mc.SequenceNumber)
                        .Where(mc => mc.TrimClip != null && mc.TrimClip.Song != null)
                        .Select(mc => new
                        {
                            mc.MedleyClipId,
                            mc.SequenceNumber,
                            mc.TrimClipId,
                            mc.TrimClip.StartMs,
                            mc.TrimClip.EndMs,
                            Song = new
                            {
                                mc.TrimClip.Song.SongId,
                                mc.TrimClip.Song.SongTitle,
                                mc.TrimClip.Song.ArtistName,
                                mc.TrimClip.Song.MovieName,
                                mc.TrimClip.Song.DurationMs,
                                mc.TrimClip.Song.FilePath
                            }
                        })
                })
                .FirstOrDefault();

            if (medley == null)
                return NotFound("Medley not found");

            return Ok(medley);
        }

        // ✅ SHARE MEDLEY
        [HttpPost("share")]
        public IActionResult ShareMedley([FromBody] ShareMedleyDto dto)
        {
            var sourceMedley = _db.Medleys
                .Include(m => m.MedleyClips)
                    .ThenInclude(mc => mc.TrimClip)
                .FirstOrDefault(m => m.MedleyId == dto.MedleyId);

            if (sourceMedley == null) return NotFound("Medley not found");

            var targetUser = _db.Users.Find(dto.TargetUserId);
            if (targetUser == null) return NotFound("Target user not found");

            // Clone Medley
            var sharedMedley = new Medley
            {
                MedleyName = $"{sourceMedley.MedleyName} (Shared from {sourceMedley.User?.UserName ?? "Another User"})",
                UserId = targetUser.UserId,
                ComposerName = sourceMedley.ComposerName,
                Category = sourceMedley.Category,
                IsFinal = false,
                ClipCount = sourceMedley.ClipCount,
                TotalDurationMs = sourceMedley.TotalDurationMs
            };

            _db.Medleys.Add(sharedMedley);
            _db.SaveChanges();

            // Clone Clips
            foreach (var mc in sourceMedley.MedleyClips)
            {
                var sharedClip = new MedleyClip
                {
                    MedleyId = sharedMedley.MedleyId,
                    TrimClipId = mc.TrimClipId,
                    SequenceNumber = mc.SequenceNumber
                };
                _db.MedleyClips.Add(sharedClip);
            }

            _db.SaveChanges();

            return Ok(new { message = "Medley shared successfully!" });
        }
        // ✅ DELETE CATEGORY (REASSIGN TO GENERAL)
        [HttpDelete("category/{categoryName}")]
        public IActionResult DeleteCategory(string categoryName, int userId)
        {
            if (categoryName == "General") return BadRequest("Cannot delete General category.");

            var medleys = _db.Medleys
                .Where(m => m.UserId == userId && m.Category == categoryName)
                .ToList();

            foreach (var medley in medleys)
            {
                medley.Category = "General";
            }

            _db.SaveChanges();

            return Ok(new { message = $"Category '{categoryName}' removed. {medleys.Count} medleys moved to General." });
        }
    }

    public class ShareMedleyDto
    {
        public int MedleyId { get; set; }
        public int TargetUserId { get; set; }
    }
}