import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './login.css';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    console.log("Login sequence started...");

    try {
      const response = await axios.post("http://localhost:5272/api/auth/login", {
        email: email,
        password: password
      });

      console.log("Server Response:", response.data);

      if (response.status === 200) {
        alert("Login Successful!");
        localStorage.setItem("user", JSON.stringify(response.data));
        navigate('/home');
      }
    } catch (error) {
      console.error("Login Error:", error);
      if (error.response) {
        const data = error.response.data;
        const message = data.errors
          ? Object.values(data.errors).flat().join(", ")
          : data.title || "Invalid Credentials";
        alert("Login Failed: " + message);
      } else {
        alert("Server not responding. Visual Studio check karein.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="header-fixed">
        <h1 className="main-title">Songs Medley Maker & DJ</h1>
      </div>
      <div className="login-content">
        <form className="login-form" onSubmit={handleLogin}>
          <h1 className="page-heading">Login</h1>
          <div className="input-row-box-dark">
            <input
              className="actual-input"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="input-row-box-dark">
            <input
              type="password"
              className="actual-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="actions-section">
            <button type="submit" className="small-blue-btn" disabled={loading}>
              {loading ? "Verifying..." : "Login"}
            </button>
            <button
              type="button"
              className="small-blue-btn"
              onClick={() => navigate('/create')}
            >
              Create Account
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;