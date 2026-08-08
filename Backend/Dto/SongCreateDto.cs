namespace SongMelodey.Dto
{
    public class SongCreateDto
    {

        public int? ThemeId { get; set; }
        public string SongTitle { get; set; }
        public string ArtistName { get; set; }
        public string MovieName { get; set; }
        public int UserId { get; set; }
        public IFormFile File { get; set; }
    }
}
