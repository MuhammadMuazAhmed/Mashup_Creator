import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './addcategory.css';

const Addcategory = () => {
  const navigate = useNavigate();
  const [showPopup, setShowPopup] = useState(false);

  // Form handle karne ke liye (Abhi sirf console check karega)
  const handleSave = (e) => {
    e.preventDefault();
    setShowPopup(true);
  };

  return (
    <div className="add-cat-page-wrapper">
      {/* Header matching your design */}
      <div className="header-fixed">
        <span className="back-arrow" onClick={() => navigate('/library')}>←</span>
        <h1 className="main-title">Songs Medley Maker</h1>
      </div>

      <div className="add-cat-form-container">
        <h2 className="page-heading">Add Category</h2>

        <form onSubmit={handleSave}>
          <div className="form-group">
            <label>Category Name</label>
            <input 
              type="text" 
              placeholder="e.g., Party Band" 
              className="cat-input-field" 
              required
            />
          </div>

          <div className="form-group">
            <label>Category Theme</label>
            <input 
              type="text" 
              placeholder="e.g., Celebration" 
              className="cat-input-field" 
              required
            />
          </div>

          <div className="save-action-area">
            <button type="submit" className="orange-submit-btn">
              Save
            </button>
          </div>
        </form>

        {/* Green Circled Confirmation Popup from Slide 10 */}
        {showPopup && (
          <div className="modal-overlay">
            <div className="modal-content">
              <p>Are you sure you want to save the category?</p>
              <div className="modal-buttons">
                <button className="modal-btn-yes" onClick={() => navigate('/library')}>Yes</button>
                <button className="modal-btn-no" onClick={() => setShowPopup(false)}>No</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Addcategory; // Ye line check karein, ye lazmi honi chahiye!