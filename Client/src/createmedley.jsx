import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import WaveSurfer from "wavesurfer.js";
import "./createmedley.css";

const API = "http://localhost:5272/api";

// Global drag lock — only one card can drag at a time
const globalDragRef = { songId: null, handle: null, containerEl: null };

function SongCard({ song, index, total, onMove, onDelete, onTrimChange }) {
  const waveRef = useRef(null);
  const wsRef = useRef(null);
  const containerRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const duration = Math.floor(song.durationMs / 1000);

  // Internal trim state — not synced from props during drag
  const [startTime, setStartTime] = useState(song.startTime);
  const [endTime, setEndTime] = useState(song.endTime);

  // Keep refs for use inside event listeners
  const startRef = useRef(startTime);
  const endRef = useRef(endTime);
  startRef.current = startTime;
  endRef.current = endTime;

  useEffect(() => {
    if (!waveRef.current) return;
    wsRef.current = WaveSurfer.create({
      container: waveRef.current,
      waveColor: "#555",
      progressColor: "#7986cb",
      cursorColor: "transparent",
      barWidth: 2,
      barGap: 1,
      barRadius: 2,
      height: 80,
      normalize: true,
      interact: false,
    });
    wsRef.current.load(song.localUrl);
    wsRef.current.on("ready", () => setReady(true));
    wsRef.current.on("finish", () => setPlaying(false));
    return () => wsRef.current?.destroy();
  }, [song.localUrl]);

  const togglePlay = () => {
    if (!wsRef.current || !ready) return;
    if (playing) {
      wsRef.current.pause();
      setPlaying(false);
    } else {
      wsRef.current.play(startRef.current, endRef.current);
      setPlaying(true);
    }
  };

  // Register drag once — completely isolated per card
  useEffect(() => {
    let activeHandle = null;

    const getTime = (e) => {
      if (!containerRef.current) return null;
      const rect = containerRef.current.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const x = clientX - rect.left;
      const pct = Math.min(Math.max(x / rect.width, 0), 1);
      return Math.round(pct * duration);
    };

    const onMove = (e) => {
      if (!activeHandle) return;
      const time = getTime(e);
      if (time === null) return;

      if (activeHandle === "left") {
        if (time < endRef.current - 1) setStartTime(time);
      } else {
        if (time > startRef.current + 1) setEndTime(time);
      }
    };

    const onUp = () => {
      if (!activeHandle) return;
      // Only report to parent when drag ends
      onTrimChange(song.id, "startTime", startRef.current);
      onTrimChange(song.id, "endTime", endRef.current);
      activeHandle = null;
    };

    const leftHandle = containerRef.current?.querySelector(".trim-handle.left");
    const rightHandle = containerRef.current?.querySelector(".trim-handle.right");

    const onLeftDown = (e) => { e.preventDefault(); e.stopPropagation(); activeHandle = "left"; };
    const onRightDown = (e) => { e.preventDefault(); e.stopPropagation(); activeHandle = "right"; };

    leftHandle?.addEventListener("mousedown", onLeftDown);
    leftHandle?.addEventListener("touchstart", onLeftDown);
    rightHandle?.addEventListener("mousedown", onRightDown);
    rightHandle?.addEventListener("touchstart", onRightDown);

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onUp);

    return () => {
      leftHandle?.removeEventListener("mousedown", onLeftDown);
      leftHandle?.removeEventListener("touchstart", onLeftDown);
      rightHandle?.removeEventListener("mousedown", onRightDown);
      rightHandle?.removeEventListener("touchstart", onRightDown);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
  }, []); // runs once only

  const leftPct = (startTime / duration) * 100;
  const rightPct = ((duration - endTime) / duration) * 100;

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div className="song-card">
      <div className="song-header">
        <div className="song-info">
          <p className="song-title">{song.songTitle}</p>
          <p className="song-meta">{song.artistName} &bull; {song.movieName}</p>
        </div>
        <div className="song-header-actions">
          <button className="icon-btn" onClick={() => onMove(index, -1)} disabled={index === 0}>↑</button>
          <button className="icon-btn" onClick={() => onMove(index, 1)} disabled={index === total - 1}>↓</button>
          <button className="icon-btn delete" onClick={() => onDelete(song.id)}>✕</button>
        </div>
      </div>

      <div className="waveform-row">
        <button className="play-btn-wave" onClick={togglePlay}>
          {playing ? "⏸" : "▶"}
        </button>

        <div className="waveform-container" ref={containerRef}>
          <div ref={waveRef} />

          <div className="trim-overlay left" style={{ width: `${leftPct}%` }} />
          <div className="trim-overlay right" style={{ width: `${rightPct}%` }} />
          <div className="trim-region" style={{ left: `${leftPct}%`, right: `${rightPct}%` }} />

          <div className="trim-handle left" style={{ left: `${leftPct}%` }}>
            <div className="handle-bar" />
          </div>

          <div className="trim-handle right" style={{ right: `${rightPct}%` }}>
            <div className="handle-bar" />
          </div>

          <div className="trim-tooltip left" style={{ left: `${leftPct}%` }}>
            {formatTime(startTime)}
          </div>
          <div className="trim-tooltip right" style={{ right: `${rightPct}%` }}>
            {formatTime(endTime)}
          </div>
        </div>
      </div>

      <div className="time-display">
        <span>{formatTime(startTime)}</span>
        <span className="clip-len">{endTime - startTime}s selected</span>
        <span>{formatTime(endTime)}</span>
      </div>
    </div>
  );
}

function CreateMedley() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [songs, setSongs] = useState([]);
  const [medleyId, setMedleyId] = useState(null);
  const [medleyForm, setMedleyForm] = useState({ medleyName: "", composerName: "", category: "General" });
  const [showMedleyForm, setShowMedleyForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
        fetchMedleyForEdit(id);
    }
  }, [id]);

  const fetchMedleyForEdit = async (mId) => {
    try {
        setLoading(true);
        console.log("Fetching medley for edit:", mId);
        const res = await axios.get(`${API}/Medley/${mId}/full`);
        const data = res.data;
        console.log("Raw medley data received:", data);
        
        // Handle both PascalCase and camelCase for root properties
        const mIdVal = data.medleyId ?? data.MedleyId;
        const mName = data.medleyName ?? data.MedleyName;
        const cName = data.composerName ?? data.ComposerName;
        const cat = data.category ?? data.Category;
        const clipsArray = data.clips ?? data.Clips ?? [];

        setMedleyId(mIdVal);
        setMedleyForm({
            medleyName: mName || "",
            composerName: cName || "",
            category: cat || "General"
        });

        const formattedSongs = clipsArray.map(clip => {
            const s = clip.song || clip.Song;
            if (!s) return null;

            const start = clip.startMs ?? clip.StartMs ?? 0;
            const end = clip.endMs ?? clip.EndMs ?? (s.durationMs || s.DurationMs || 0);
            const path = s.filePath || s.FilePath || "";

            return {
                id: s.songId ?? s.SongId ?? clip.songId ?? clip.SongId ?? (Date.now() + Math.random()),
                songId: s.songId ?? s.SongId,
                songTitle: s.songTitle ?? s.SongTitle ?? "Unknown Song",
                artistName: s.artistName ?? s.ArtistName ?? "Unknown Artist",
                movieName: s.movieName ?? s.MovieName ?? "",
                durationMs: s.durationMs ?? s.DurationMs ?? 0,
                filePath: path,
                startTime: start / 1000,
                endTime: end / 1000,
                localUrl: path ? `http://localhost:5272${path}` : ""
            };
        }).filter(item => item !== null);

        console.log("Formatted songs for state:", formattedSongs);
        setSongs(formattedSongs);
    } catch (err) {
        console.error("Error fetching medley for edit:", err);
        alert("Failed to load medley for editing.");
    } finally {
        setLoading(false);
    }
  };
  const [showChoiceModal, setShowChoiceModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    songTitle: "", artistName: "", movieName: "", file: null
  });
  const [uploading, setUploading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showLibraryModal, setShowLibraryModal] = useState(false);
  const [librarySongs, setLibrarySongs] = useState([]);
  const [libSearchTerm, setLibSearchTerm] = useState("");

  const fetchLibrarySongs = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user || !user.userId) return;

      const res = await axios.get(`${API}/Song?userId=${user.userId}`);
      setLibrarySongs(res.data);
    } catch (err) {
      console.error("Error fetching library songs:", err);
    }
  };

  const addSongFromLibrary = (song) => {
    console.log("Adding song from library:", song);
    const fPath = song.filePath ?? song.FilePath ?? "";
    const durMs = song.durationMs ?? song.DurationMs ?? 0;
    const sId = song.songId ?? song.SongId ?? (Date.now() + Math.random());
    
    const newSong = {
      ...song,
      id: sId,
      songId: sId,
      songTitle: song.songTitle ?? song.SongTitle ?? "Unknown",
      artistName: song.artistName ?? song.ArtistName ?? "Unknown",
      movieName: song.movieName ?? song.MovieName ?? "",
      durationMs: durMs,
      filePath: fPath,
      startTime: 0,
      endTime: Math.floor(durMs / 1000),
      localUrl: fPath ? `http://localhost:5272${fPath}` : ""
    };

    console.log("Formatted library song:", newSong);
    setSongs(prev => [...prev, newSong]);
    setShowLibraryModal(false);
  };


  const handleUpload = async () => {
    if (!uploadForm.file || !uploadForm.songTitle || !uploadForm.artistName || !uploadForm.movieName) {
      return alert("Fill all fields and select a file");
    }
    setUploading(true);
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user || !user.userId) return alert("You must be logged in");

      const fd = new FormData();
      fd.append("SongTitle", uploadForm.songTitle);
      fd.append("ArtistName", uploadForm.artistName);
      fd.append("MovieName", uploadForm.movieName);
      fd.append("UserId", user.userId);
      fd.append("File", uploadForm.file);

      const res = await axios.post(`${API}/Song/add`, fd);
      const newSong = res.data;

      setSongs(prev => [...prev, {
        ...newSong,
        id: newSong.songId || newSong.SongId || newSong.id,
        startTime: 0,
        endTime: Math.floor(newSong.durationMs / 1000),
        localUrl: URL.createObjectURL(uploadForm.file)
      }]);

      setUploadForm({ songTitle: "", artistName: "", movieName: "", file: null });
      setShowUploadModal(false);
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const updateTrim = (songId, field, value) => {
    setSongs(prev => prev.map(s =>
      s.id === songId ? { ...s, [field]: Number(value) } : s
    ));
  };

  const moveSong = (index, direction) => {
    const newSongs = [...songs];
    const target = index + direction;
    if (target < 0 || target >= songs.length) return;
    [newSongs[index], newSongs[target]] = [newSongs[target], newSongs[index]];
    setSongs(newSongs);
  };

  const deleteSong = (songId) => {
    setSongs(prev => prev.filter(s => s.id !== songId));
  };

  const saveMedley = async () => {
    if (!medleyForm.medleyName || !medleyForm.composerName) return alert("Enter medley details");
    if (songs.length === 0) return alert("Add at least one song");

    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || !user.userId) return alert("You must be logged in");

    setLoading(true);
    try {
      // Step 1 — Create medley
      const res = await axios.post(`${API}/Medley/create`, {
        medleyName: medleyForm.medleyName,
        composerName: medleyForm.composerName,
        category: medleyForm.category || "General",
        userId: user.userId,
      });
      const newMedleyId = res.data.medleyId;
      setMedleyId(newMedleyId);

      // Step 2 — For each song: create trim clip first, then add to medley
      for (let i = 0; i < songs.length; i++) {
        const song = songs[i];

        // Create trim clip — backend expects milliseconds
        const trimRes = await axios.post(`${API}/TrimClip/create-from-song`, {
          songId: song.id,
          startMs: song.startTime * 1000,   // seconds → ms
          endMs: song.endTime * 1000,       // seconds → ms
          title: song.songTitle
        });

        const trimClipId = trimRes.data.trimClipId;

        // Add trim clip to medley with sequence number
        await axios.post(`${API}/MedleyClip/${newMedleyId}`, {
          TrimClipId: trimClipId,       // ← capital T and C to match backend
          SequenceNumber: i + 1         // ← capital S and N to match backend
        });
      }

      alert("Medley saved! Generating audio...");
      
      // Step 3 — Export (Generate) audio automatically
      try {
          await axios.post(`${API}/Medley/Export/${newMedleyId}`);
          alert("Medley generated successfully!");
      } catch (exportErr) {
          console.error("Export failed during save:", exportErr);
          alert("Medley saved, but audio generation failed. You can retry from the library.");
      }

      setShowMedleyForm(false);
      navigate('/library'); // Go to library to see the result
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || err.response?.data || "Failed to save medley";
      alert("Error: " + msg);
    } finally {
      setLoading(false);
    }
  };

  const exportMedley = async () => {
    if (!medleyId) return alert("Save the medley first");
    setExporting(true);
    try {
      const res = await axios.post(`${API}/Medley/Export/${medleyId}`);
      if (res.data.success && res.data.filePath) {
        // Trigger download
        const downloadUrl = `http://localhost:5272${res.data.filePath}`;
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.setAttribute("download", `medley_${medleyId}.mp3`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        alert("Medley exported and download started!");
      } else {
        alert("Export failed: " + (res.data.error || "Unknown error"));
      }
    } catch (err) {
      console.error(err);
      alert("Export failed");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="header-fixed">
        <button className="back-arrow-btn" onClick={() => navigate(-1)}>&#8592;</button>
        <h1 className="main-title">Songs Medley Maker & DJ</h1>
      </div>

      <div className="content-area">
        <p className="screen-subtitle">Create Medley</p>

        <div className="medley-actions">
          <button className="medley-btn" onClick={() => setShowChoiceModal(true)}>+ Add Song</button>
          <button className="medley-btn" onClick={() => setShowMedleyForm(true)} disabled={songs.length === 0}>Save Medley</button>
          {medleyId && (
            <button className="medley-btn" onClick={exportMedley} disabled={exporting}>
              {exporting ? "Exporting..." : "Export"}
            </button>
          )}
        </div>

        {songs.length === 0 ? (
          <p className="empty-msg">No songs added yet. Click "+ Add Song" to begin.</p>
        ) : (
          <div className="songs-list">
            {songs.map((song, index) => (
              <SongCard
                key={song.id + "-" + index}
                song={song}
                index={index}
                total={songs.length}
                onMove={moveSong}
                onDelete={deleteSong}
                onTrimChange={updateTrim}
              />
            ))}
          </div>
        )}
      </div>

      {showUploadModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 className="modal-title">Add Song</h2>
            <div className="medley-input-box">
              <input className="medley-input" placeholder="Song Title"
                value={uploadForm.songTitle}
                onChange={(e) => setUploadForm({ ...uploadForm, songTitle: e.target.value })} />
            </div>
            <div className="medley-input-box">
              <input className="medley-input" placeholder="Artist Name"
                value={uploadForm.artistName}
                onChange={(e) => setUploadForm({ ...uploadForm, artistName: e.target.value })} />
            </div>
            <div className="medley-input-box">
              <input className="medley-input" placeholder="Movie Name"
                value={uploadForm.movieName}
                onChange={(e) => setUploadForm({ ...uploadForm, movieName: e.target.value })} />
            </div>
            <label className="file-label">
              {uploadForm.file ? uploadForm.file.name : "Choose MP3 / MP4 / Audio File"}
              <input type="file" accept="audio/*,video/mp4" hidden
                onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files[0] })} />
            </label>
            <div className="modal-actions">
              <button className="pill-btn-medley" onClick={handleUpload} disabled={uploading}>
                {uploading ? "Uploading..." : "Upload"}
              </button>
              <button className="pill-btn-medley cancel" onClick={() => setShowUploadModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {showMedleyForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 className="modal-title">Save Medley</h2>
            <div className="medley-input-box">
              <input className="medley-input" placeholder="Medley Name"
                value={medleyForm.medleyName}
                onChange={(e) => setMedleyForm({ ...medleyForm, medleyName: e.target.value })} />
            </div>
            <div className="medley-input-box">
              <input className="medley-input" placeholder="Composer Name"
                value={medleyForm.composerName}
                onChange={(e) => setMedleyForm({ ...medleyForm, composerName: e.target.value })} />
            </div>
            <div className="medley-input-box">
              <select 
                className="medley-input" 
                value={medleyForm.category === "Other" ? "Other" : (["General", "Favourites", "Sad", "Party", "Jazz"].includes(medleyForm.category) ? medleyForm.category : "Other")}
                onChange={(e) => {
                  const val = e.target.value;
                  setMedleyForm({ ...medleyForm, category: val === "Other" ? "" : val });
                }}
                style={{ backgroundColor: '#1a1a1a', color: 'white' }}
              >
                {["General", "Favourites", "Sad", "Party", "Jazz"].map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
                <option value="Other">Other...</option>
              </select>
            </div>
            {!["General", "Favourites", "Sad", "Party", "Jazz"].includes(medleyForm.category) && (
              <div className="medley-input-box">
                <input 
                  className="medley-input" 
                  placeholder="Enter Custom Category"
                  value={medleyForm.category}
                  onChange={(e) => setMedleyForm({ ...medleyForm, category: e.target.value })} 
                />
              </div>
            )}
            <div className="modal-actions">
              <button className="pill-btn-medley" onClick={saveMedley} disabled={loading}>
                {loading ? "Saving..." : "Save"}
              </button>
              <button className="pill-btn-medley cancel" onClick={() => setShowMedleyForm(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      {showChoiceModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 className="modal-title">Add Song</h2>

            <button
              className="choice-btn"
              onClick={() => {
                setShowChoiceModal(false);
                setShowUploadModal(true);
              }}
            >
              ➕ Add New Song
            </button>

            <button
              className="choice-btn"
              onClick={() => {
                setShowChoiceModal(false);
                setShowLibraryModal(true);
                fetchLibrarySongs();
              }}
            >
              📚 Add From Library
            </button>

            <button
              className="pill-btn-medley cancel"
              onClick={() => setShowChoiceModal(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      {showLibraryModal && (
        <div className="modal-overlay">
          <div className="modal library-modal">
            <h2 className="modal-title">Select Song from Library</h2>
            <div className="medley-input-box">
              <input 
                className="medley-input" 
                placeholder="Search songs..." 
                value={libSearchTerm}
                onChange={(e) => setLibSearchTerm(e.target.value)}
              />
            </div>
            <div className="library-list">
              {librarySongs
                .filter(s => s.songTitle.toLowerCase().includes(libSearchTerm.toLowerCase()) || s.artistName.toLowerCase().includes(libSearchTerm.toLowerCase()))
                .map(song => (
                <div key={song.songId} className="lib-song-item" onClick={() => addSongFromLibrary(song)}>
                  <div className="lib-song-info">
                    <p className="lib-song-title">{song.songTitle}</p>
                    <p className="lib-song-meta">{song.artistName} {song.movieName ? `• ${song.movieName}` : ''}</p>
                  </div>
                  <button className="add-lib-btn">+</button>
                </div>
              ))}
            </div>
            <div className="modal-actions">
              <button className="pill-btn-medley cancel" onClick={() => setShowLibraryModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CreateMedley;