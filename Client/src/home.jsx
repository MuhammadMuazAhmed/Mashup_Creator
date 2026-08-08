import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-page">
      <div className="header-fixed">
        <h1 className="main-title">Songs Medley Maker</h1>
      </div>

      {/* Welcome Box */}
      <div className="welcome-box">
        <p>Welcome Back</p>
        <h5>Create your medley</h5>
      </div>

      {/* Buttons Container */}
      <div className="button-container">
        {/* Yahan path ko '/create-medley' kar diya taake account page na khule */}
        <div className="action-button" onClick={() => navigate('/create-medley')}>
          <div className="icon-style">▶</div>
          <h5>Create Medley</h5>
        </div>

        <div className="action-button" onClick={() => navigate('/library')}>
          <div className="icon-style">📄</div>
          <h5>My library</h5>
        </div>

        <div className="action-button" onClick={() => navigate('/setting')}>
          <div className="icon-style">⚙</div>
          <h5>Settings</h5>
        </div>
      </div>
    </div>
  );
};

export default Home;