import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './setting.css';

function Setting() {
  const navigate = useNavigate();
  
  // Load initial settings from localStorage
  const [isNotify, setIsNotify] = useState(() => {
    const saved = localStorage.getItem('notifications');
    return saved !== null ? JSON.parse(saved) : true;
  });
  
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved !== null ? saved === 'dark' : true; // Default to dark as per current design
  });

  // Apply theme when isDark changes
  useEffect(() => {
    if (isDark) {
      document.body.classList.add('dark-mode');
      document.body.classList.remove('light-mode');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.add('light-mode');
      document.body.classList.remove('dark-mode');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  // Save notifications setting
  useEffect(() => {
    localStorage.setItem('notifications', JSON.stringify(isNotify));
  }, [isNotify]);

  const handleLogout = () => {
    // Clear user session (assuming localStorage is used for auth)
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <div className="setting-page">
      {/* Header with Back Arrow in Corner */}
      <div className="header-fixed">
        <button className="back-arrow-corner" onClick={() => navigate(-1)}>
          ←
        </button>
        <h1 className="main-title">Songs Medley Maker & DJ</h1>
      </div>

      {/* Centered Heading */}
      <div className="heading-container">
        <h1 className="page-title">Settings</h1>
      </div>

      {/* Settings Boxes */}
      <div className="settings-list">
        
        <div className="rounded-box">
          <div className="toggle-content">
            <span className="label-text">Notifications</span>
            <button 
              onClick={() => setIsNotify(!isNotify)} 
              className={`btn ${isNotify ? 'on' : 'off'}`}
            >
              {isNotify ? "ON" : "OFF"}
            </button>
          </div>
        </div>

        <div className="rounded-box">
          <div className="toggle-content">
            <span className="label-text">Dark Theme</span>
            <button 
              onClick={() => setIsDark(!isDark)} 
              className={`btn ${isDark ? 'on' : 'off'}`}
            >
              {isDark ? "ON" : "OFF"}
            </button>
          </div>
        </div>

        <div className="rounded-box" onClick={handleLogout} style={{ cursor: 'pointer' }}>
          <div className="toggle-content">
            <span className="label-text">Logout</span>
            <span className="version-text">Sign out of account</span>
          </div>
        </div>

        <div className="rounded-box">
          <div className="toggle-content">
            <span className="label-text">About</span>
            <span className="version-text">v1.0.0</span>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Setting;