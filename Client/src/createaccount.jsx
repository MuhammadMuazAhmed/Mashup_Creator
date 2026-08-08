import React, { useState } from "react";
import "./createaccount.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function CreateAccount() {
  const navigate = useNavigate();

  // 1. Input States
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false); // Button disable karne ke liye jab request ja rahi ho

  // 2. Register Function
  const handleRegister = async (e) => {
    e.preventDefault();

    // Basic Validation
    if (!username || !email || !password) {
      alert("Please fill all fields");
      return;
    }

    setLoading(true); // Loading start

    try {
      console.log("Sending Request to: http://localhost:5272/api/auth/register");

      const response = await axios.post(
        "http://localhost:5272/api/auth/register",
        {
          userName: username,
          email: email,
          password: password
        },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.status === 200 || response.status === 201) {
        alert("🎉 Account Created Successfully! redirecting to login...");
        navigate("/");
      }

    } catch (error) {
      console.error("Full Error Details:", error);

      if (error.response) {
        // Server ne error bheja (e.g. User already exists)
        alert("Registration Failed: " + (error.response.data || "Invalid data provided"));
      } else if (error.request) {
        // Connection hi nahi ban saki
        alert("❌ Server Connection Failed!\n1. Check if Visual Studio is RUNNING.\n2. Verify Port is 5249.\n3. Check if Firewall is blocking the connection.");
      } else {
        alert("An unexpected error occurred: " + error.message);
      }
    } finally {
      setLoading(false); // Loading stop
    }
  };

  return (
    <div className="login-page">
      <div className="header-fixed">
        <h1 className="main-title">Songs Medley Maker & DJ</h1>
      </div>

      <div className="login-content">
        <div className="login-container">
          <h2 className="screen-subtitle">Create Account</h2>

          <form onSubmit={handleRegister}>

            {/* Username */}
            <div className="input-row">
              <div className="input-box">
                <input
                  type="text"
                  className="actual-input"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Email */}
            <div className="input-row">
              <div className="input-box">
                <input
                  type="email"
                  className="actual-input"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div className="input-row">
              <div className="input-box">
                <input
                  type="password"
                  className="actual-input"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="actions-section">
              <button
                type="submit"
                className={`pill-btn login-blue ${loading ? 'opacity-50' : ''}`}
                disabled={loading}
              >
                {loading ? "Creating..." : "Create Account"}
              </button>

              <button
                type="button"
                className="pill-btn"
                onClick={() => navigate('/')}
                disabled={loading}
              >
                Already have an account? Login
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateAccount;