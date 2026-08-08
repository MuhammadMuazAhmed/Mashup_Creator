import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './library.css';

const API = "http://localhost:5272/api";

function Library() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [medleys, setMedleys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [playingMedleyId, setPlayingMedleyId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [generatingId, setGeneratingId] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [medleyToShare, setMedleyToShare] = useState(null);
  const audioRef = useRef(null);

  useEffect(() => {
    fetchLibraryData();
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const dynamicCategories = ["All", ...new Set(medleys.map(m => m.category || "General"))];

  const fetchLibraryData = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user || !user.userId) return;

      const res = await axios.get(`${API}/Medley?userId=${user.userId}`);
      setMedleys(res.data);
    } catch (err) {
      console.error("Error fetching library data:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
        const currentUser = JSON.parse(localStorage.getItem("user"));
        const res = await axios.get(`${API}/Auth/users`);
        // Filter out current user
        setUsers(res.data.filter(u => u.userId !== currentUser.userId));
    } catch (err) {
        console.error("Error fetching users:", err);
    }
  };

  const openShareModal = (medleyId) => {
    setMedleyToShare(medleyId);
    setShowShareModal(true);
    fetchUsers();
  };

  const handleShareToUser = async (targetUserId) => {
    try {
        const res = await axios.post(`${API}/Medley/share`, {
            medleyId: medleyToShare,
            targetUserId: targetUserId
        });
        alert(res.data.message || "Medley shared successfully!");
        setShowShareModal(false);
    } catch (err) {
        console.error("Error sharing medley:", err);
        alert("Failed to share medley.");
    }
  };

  const handleGenerateMedley = async (medleyId) => {
    setGeneratingId(medleyId);
    try {
        const res = await axios.post(`${API}/Medley/Export/${medleyId}`);
        if (res.data.success) {
            alert("Medley generated successfully!");
            fetchLibraryData(); // Refresh to get the new path
        } else {
            alert("Failed to generate medley: " + res.data.error);
        }
    } catch (err) {
        console.error("Error generating medley:", err);
        alert("Failed to generate medley.");
    } finally {
        setGeneratingId(null);
    }
  };

  const handleShareMedley = (medleyId) => {
    openShareModal(medleyId);
  };

  const handlePlayPauseMedley = (medley) => {
    if (!medley.outputFilePath) {
        handleGenerateMedley(medley.medleyId);
        return;
    }
    const url = `http://localhost:5272${medley.outputFilePath}`;
    
    if (playingMedleyId === medley.medleyId) {
      audioRef.current.pause();
      setPlayingMedleyId(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      audioRef.current = new Audio(url);
      audioRef.current.play();
      setPlayingMedleyId(medley.medleyId);
      
      audioRef.current.onended = () => {
        setPlayingMedleyId(null);
      };
    }
  };

  const handleDeleteCategory = async () => {
    if (selectedCategory === "All" || selectedCategory === "General") return;
    if (!window.confirm(`Are you sure you want to delete the category "${selectedCategory}"? All medleys in this category will be moved to "General".`)) return;

    try {
        const user = JSON.parse(localStorage.getItem("user"));
        await axios.delete(`${API}/Medley/category/${encodeURIComponent(selectedCategory)}?userId=${user.userId}`);
        setSelectedCategory("All");
        fetchLibraryData();
    } catch (err) {
        console.error("Error deleting category:", err);
        alert("Failed to delete category.");
    }
  };

  const filteredMedleys = medleys.filter(medley => {
    const matchesSearch = medley.medleyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          medley.composerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || (medley.category || "General") === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="library-page">
      {/* Header with Integrated Back Arrow */}
      <div className="header-fixed">
        <span className="back-arrow" onClick={() => navigate('/home')}>←</span>
        <h1 className="main-title">Songs Medley Maker</h1>
      </div>

      <div className="library-main-content">
        <h2 className="page-heading">My Library</h2>

        {/* Search Input and Category Filter */}
        <div className="input-group-centered" style={{ display: 'flex', gap: '10px', alignItems: 'center', maxWidth: '800px', margin: '0 auto', marginBottom: '20px' }}>
          <input 
            type="text" 
            placeholder="Search medleys by name or composer"
            className="lib-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ flex: 1 }}
          />
          <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
            <select 
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="lib-input"
              style={{ width: '150px', backgroundColor: '#2c2c2c', color: 'white' }}
            >
              {dynamicCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            {selectedCategory !== "All" && selectedCategory !== "General" && (
                <button 
                  className="delete-cat-btn" 
                  onClick={handleDeleteCategory}
                  title="Delete this category"
                  style={{ 
                    backgroundColor: '#ff4d4d', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '50%', 
                    width: '30px', 
                    height: '30px', 
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px'
                  }}
                >
                  ×
                </button>
            )}
          </div>
        </div>

        <div className="results-info">
          <span className="results-text">Results ({filteredMedleys.length})</span>
        </div>

        {/* Results Space */}
        <div className="results-panel">
          {loading ? (
            <div className="empty-placeholder">Loading medleys...</div>
          ) : filteredMedleys.length > 0 ? (
            <div className="songs-grid">
              {filteredMedleys.map((medley) => (
                <div key={medley.medleyId} className="song-item">
                  <div className="song-icon-container">
                    <button 
                      className="play-btn-lib" 
                      onClick={() => handlePlayPauseMedley(medley)}
                      disabled={generatingId === medley.medleyId}
                    >
                      {generatingId === medley.medleyId ? '⚙️' : (playingMedleyId === medley.medleyId ? '⏸' : '▶')}
                    </button>
                  </div>
                  <div className="song-details" style={{ flex: 1 }}>
                    <p className="song-name">{medley.medleyName}</p>
                    <p className="song-artist">{medley.composerName} • {medley.clipCount} clips • {medley.category}</p>
                    {!medley.outputFilePath && (
                        <p style={{ color: '#ff4d4d', fontSize: '0.8rem' }}>Not generated yet</p>
                    )}
                  </div>
                  <div className="song-actions-lib" style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      className="edit-btn-lib" 
                      onClick={() => navigate(`/create-medley/${medley.medleyId}`)}
                      style={{ padding: '5px 10px', borderRadius: '5px', border: 'none', backgroundColor: '#4a90e2', color: 'white', cursor: 'pointer' }}
                    >
                      Edit
                    </button>
                    <button 
                      className="share-btn-lib" 
                      onClick={() => handleShareMedley(medley.medleyId)}
                      style={{ padding: '5px 10px', borderRadius: '5px', border: 'none', backgroundColor: '#50c878', color: 'white', cursor: 'pointer' }}
                    >
                      Share
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-placeholder">No medleys found</div>
          )}
        </div>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="modal" style={{ backgroundColor: '#1e1e1e', padding: '20px', borderRadius: '15px', width: '90%', maxWidth: '400px', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
            <h2 className="modal-title" style={{ color: 'white', textAlign: 'center', marginBottom: '20px' }}>Share Medley</h2>
            <div className="user-list" style={{ overflowY: 'auto', flex: 1, marginBottom: '20px' }}>
              {users.length > 0 ? users.map(user => (
                <div key={user.userId} className="user-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderBottom: '1px solid #333' }}>
                  <div className="user-info">
                    <p style={{ color: 'white', margin: 0, fontWeight: 'bold' }}>{user.userName}</p>
                    <p style={{ color: '#888', margin: 0, fontSize: '0.8rem' }}>{user.email}</p>
                  </div>
                  <button 
                    onClick={() => handleShareToUser(user.userId)}
                    style={{ padding: '5px 15px', borderRadius: '20px', border: 'none', backgroundColor: '#4a90e2', color: 'white', cursor: 'pointer' }}
                  >
                    Send
                  </button>
                </div>
              )) : (
                <p style={{ color: '#888', textAlign: 'center' }}>No users found</p>
              )}
            </div>
            <button 
              className="pill-btn-medley cancel" 
              onClick={() => setShowShareModal(false)}
              style={{ alignSelf: 'center', padding: '10px 30px', borderRadius: '20px', border: 'none', backgroundColor: '#444', color: 'white', cursor: 'pointer' }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Library;