namespace SongMelodey.Dto
{
    using System.ComponentModel.DataAnnotations;

    public class CreateMedleyDto
    {
        public string MedleyName { get; set; }
        public int UserId { get; set; }
       // public int? ThemeId { get; set; }
        public string ComposerName { get; set; }
        public string Category { get; set; } = "General";

    }


}
