import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './index.css';

// Import lines (Check karein file names small letters mein hain ya capital)
import Login from './login';
import CreateAccount from './CreateAccount'; 
import Home from './home';
import Library from './library';
import Setting from './setting';
import Save from './save';
import Createmedley from './createmedley';


function App() {
  useEffect(() => {
    // Initialize theme from localStorage
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
      document.body.classList.add('light-mode');
      document.body.classList.remove('dark-mode');
    } else {
      document.body.classList.add('dark-mode');
      document.body.classList.remove('light-mode');
    }
  }, []);

  return (
    <Router>
      <div className="app-container">
        <Routes>
          {/* Main Login Screen */}
          <Route path="/" element={<Login />} />

          {/* Registration Screen */}
          <Route path="/create" element={<CreateAccount />} />

          {/* Dashboard/Home Screen */}
          <Route path="/home" element={<Home />} />

          {/* My Library Screen */}
          <Route path="/library" element={<Library />} />

          {/* Settings Screen */}
          <Route path="/setting" element={<Setting />} />

          {/* Save Screen */}
          <Route path="/save" element={<Save />} />

          {/* Create Medley Screen */}
          <Route path="/create-medley" element={<Createmedley />} />
          <Route path="/create-medley/:id" element={<Createmedley />} />


        </Routes>
      </div>
    </Router>
  );
}

export default App;