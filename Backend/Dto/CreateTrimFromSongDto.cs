namespace SongMelodey.Dto
{
    public class CreateTrimFromSongDto
    {
        public int SongId { get; set; }
        public int StartMs { get; set; } 
        public int EndMs { get; set; }
         
        public string Title { get; set; }
    }
}
