using Microsoft.AspNetCore.Mvc;
using SongMelodey.Dto;
using SongMelodey.Models;

namespace SongMelodey.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MedleyClipController : ControllerBase
    {
        private readonly SongsMedleyMakerAndDjContext db;

        public MedleyClipController(SongsMedleyMakerAndDjContext context)
        {
            db = context;
        }

        // ✅ ADD TRIM CLIP TO MEDLEY
        [HttpPost("{medleyId}")]
        public IActionResult AddClip(int medleyId, AddClipDto dto)
        {
            if (!db.Medleys.Any(m => m.MedleyId == medleyId))
                return BadRequest("Invalid MedleyId");

            if (!db.TrimClips.Any(t => t.TrimClipId == dto.TrimClipId))
                return BadRequest("Invalid TrimClipId");

            if (db.MedleyClips.Any(mc =>
                mc.MedleyId == medleyId && mc.TrimClipId == dto.TrimClipId))
                return BadRequest("Clip already added");

            if (db.MedleyClips.Any(mc => mc.MedleyId == medleyId && mc.SequenceNumber == dto.SequenceNumber))
                return BadRequest("Sequence number already in use");

            var medleyClip = new MedleyClip
            {
                MedleyId = medleyId,
                TrimClipId = dto.TrimClipId,
                SequenceNumber = dto.SequenceNumber
            };

            db.MedleyClips.Add(medleyClip);

            var medley = db.Medleys.Find(medleyId)!;
            medley.ClipCount++;

            db.SaveChanges();
            return Ok("Clip added to medley");
        }

        // ✅ GET CLIPS (ORDERED)
        [HttpGet("{medleyId}")]
        public IActionResult GetMedleyClips(int medleyId)
        {
            var clips = db.MedleyClips
                .Where(mc => mc.MedleyId == medleyId)
                .OrderBy(mc => mc.SequenceNumber)
                .Select(mc => new
                {
                    mc.MedleyClipId,
                    mc.TrimClipId,
                    mc.SequenceNumber,
                   trimClipName= mc.TrimClip.ClipName,
                })
                .ToList();

            return Ok(clips);
        }
        [HttpGet]
        public IActionResult GetMedleyClips()
        {
            var clips = db.MedleyClips.ToList();
            if (clips == null)
            {
                return NotFound("clips does not exists!");
            }
            return Ok(clips);
        }

        // ✅ REORDER CLIPS
        [HttpPut("reorder/{medleyId}")]
        public IActionResult ReorderClips(int medleyId, [FromBody] List<AddClipDto> clips)
        {
            if (clips == null || clips.Count == 0)
                return BadRequest("No clips sent");

            var existing = db.MedleyClips
                .Where(mc => mc.MedleyId == medleyId)
                .ToList();

            if (!existing.Any())
                return BadRequest("No clips found");

            using var transaction = db.Database.BeginTransaction();

            try
            {
                // Temporary shift to avoid duplicate SequenceNumber conflict
                foreach (var item in existing)
                {
                    item.SequenceNumber += 1000;
                }

                db.SaveChanges();

                foreach (var dto in clips)
                {
                    var item = existing.FirstOrDefault(x => x.TrimClipId == dto.TrimClipId);
                    if (item != null)
                    {
                        item.SequenceNumber = dto.SequenceNumber;
                    }
                }

                db.SaveChanges();
                transaction.Commit();

                return Ok(new { success = true, message = "Clips reordered successfully" });
            }
            catch (Exception ex)
            {
                transaction.Rollback();
                return StatusCode(500, new { success = false, error = ex.Message });
            }
        }
    }
}