namespace SongMelodey.Results
{
    public class MedleyResult
    {
        public bool Success { get; set; }
        public string? Error { get; set; }
        public string? FilePath { get; set; }
        public int TotalDurationMs { get; set; }
    }
}