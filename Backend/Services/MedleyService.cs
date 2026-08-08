using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using SongMelodey.Models;
using SongMelodey.Results;
using System.Diagnostics;
using System.Text;

namespace SongMelodey.Services
{
    public class MedleyService : IMedleyService
    {
        private readonly SongsMedleyMakerAndDjContext _db;
        private readonly IWebHostEnvironment _env;
        private readonly IConfiguration _config;
        private readonly FFprobeService _ffprobe;

        public MedleyService(
            SongsMedleyMakerAndDjContext db,
            IWebHostEnvironment env,
            IConfiguration config,
            FFprobeService ffprobe)
        {
            _db = db;
            _env = env;
            _config = config;
            _ffprobe = ffprobe;
        }

        public async Task<MedleyResult> GenerateMedleyAsync(int medleyId, CancellationToken ct)
        {
            var medley = await _db.Medleys
                .Include(m => m.MedleyClips)
                    .ThenInclude(mc => mc.TrimClip)
                .FirstOrDefaultAsync(m => m.MedleyId == medleyId, ct);

            if (medley == null)
                return new MedleyResult { Success = false, Error = "Medley not found" };

            if (!medley.MedleyClips.Any())
                return new MedleyResult { Success = false, Error = "No clips in medley" };

            var orderedClips = medley.MedleyClips
                .OrderBy(mc => mc.SequenceNumber)
                .Select(mc => mc.TrimClip.FilePath)
                .ToList();

            var root = _env.WebRootPath ?? "wwwroot";
            var medleyDir = Path.Combine(root, "medleys");
            Directory.CreateDirectory(medleyDir);

            var concatFile = Path.Combine(medleyDir, $"concat_{Guid.NewGuid()}.txt");
            var outputFile = $"medley_{medleyId}_{Guid.NewGuid()}.mp3";
            var outputPath = Path.Combine(medleyDir, outputFile);

            // 🔹 Create concat file
            var concatContent = new StringBuilder();
            foreach (var clip in orderedClips)
            {
                var fullPath = Path.Combine(root, clip.TrimStart('/'));
                concatContent.AppendLine($"file '{fullPath}'");
            }

            await File.WriteAllTextAsync(concatFile, concatContent.ToString(), ct);

            var ffmpegPath = _config["FFmpeg:ExecutablePath"] ?? "ffmpeg";

            var args =
                $"-y -f concat -safe 0 -i \"{concatFile}\" -c copy \"{outputPath}\"";

            var process = new Process
            {
                StartInfo = new ProcessStartInfo
                {
                    FileName = ffmpegPath,
                    Arguments = args,
                    RedirectStandardError = true,
                    UseShellExecute = false,
                    CreateNoWindow = true
                }
            };

            process.Start();
            string error = await process.StandardError.ReadToEndAsync();
            await process.WaitForExitAsync(ct);

            if (process.ExitCode != 0)
            {
                throw new Exception($"FFmpeg error: {error}");
            }

            // 🔹 Get duration
            var durationMs = await _ffprobe.GetAudioDurationMsAsync(outputPath);

            // 🔹 Update medley
            medley.OutputFilePath = $"/medleys/{outputFile}";
            medley.TotalDurationMs = (int)durationMs;
            medley.ClipCount = orderedClips.Count;
            medley.IsFinal = true;

            await _db.SaveChangesAsync(ct);

            return new MedleyResult
            {
                Success = true,
                FilePath = medley.OutputFilePath,
                TotalDurationMs = (int)durationMs
            };
        }
    }
}