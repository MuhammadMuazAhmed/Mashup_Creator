import React, { useState } from "react";
import "./save.css";
import { useNavigate } from "react-router-dom";

function Save() {
  const navigate = useNavigate();
  // Form ko dikhane ya chhupane ke liye state
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="page-container">
      {/* Header with Back Arrow */}
      <div className="header-fixed">
        <button className="back-arrow-btn" onClick={() => navigate(-1)}>
          ←
        </button>
        <h1 className="main-title">Songs Medley Maker & DJ</h1>
      </div>

      <div className="content-area">
        {/* Right Aligned White Heading */}
        <h2 className="screen-subtitle">Create Your Medley</h2>

        {/* Top Buttons Row */}
        <div className="medley-actions">
          {/* Is button par click karne se niche wala form khulega */}
          <button className="medley-btn" onClick={() => setShowForm(!showForm)}>
            Save
          </button>
          <button className="medley-btn">Add</button>
          <button className="medley-btn">Delete</button>
        </div>

        {/* Naya Form Section - Sirf tab dikhega jab Save dabanayenge */}
        {showForm && (
          <div className="medley-form">
            <div className="medley-input-box">
              <input type="text" placeholder="Title" className="medley-input" />
            </div>
            <div className="medley-input-box">
              <input type="text" placeholder="Singer" className="medley-input" />
            </div>
            <div className="medley-input-box">
              <textarea placeholder="Description" className="medley-input desc-area" />
            </div>



            {/* Bottom Form Buttons */}
            <div className="bottom-actions">
              <button className="pill-btn-medley">Save</button>
              <button className="pill-btn-medley">Share</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Save;