using System;
using System.Collections.Generic;

namespace SongMelodey.Models;

public partial class Song
{
    public int SongId { get; set; }

    public int? ThemeId { get; set; }

    public string SongTitle { get; set; } = null!;

    public string? MovieName { get; set; }

    public string? ArtistName { get; set; }

    public int DurationMs { get; set; }

    public int UserId { get; set; }
    public string FilePath { get; set; } = null!;

    public virtual Theme? Theme { get; set; }
    public virtual User User { get; set; } = null!;

    public virtual ICollection<TrimClip> TrimClips { get; set; } = new List<TrimClip>();
}
