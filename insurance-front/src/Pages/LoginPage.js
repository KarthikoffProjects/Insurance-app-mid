import React, { useState,useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import LoggedInPopup from '../Helper/LoggedInPopup';

import './Styles/Loginpage.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    //Creation of session on login
    axios.get('http://localhost:3000/session', { withCredentials: true })
      .then(res => {
        if (res.data.loggedIn) {
          navigate('/'); //Redirected to homepage if loggedin
        }
      })
      .catch(err => console.error("Session check error:", err));
  }, [navigate]);
  const handleLogin = (e) => {
    e.preventDefault();

    axios.post('http://localhost:3000/login', { Name: username, password: password }, { withCredentials: true })
      .then(res => {
        setShowPopup(true); // Show popup on successful login
        setTimeout(() => {
          navigate('/');  // Redirect after popup disappears
        }, 2000); // 2-second delay
      })
      .catch(err => {
        setError('Invalid username or password');
        console.error("Login error:", err);
      });
  };

  return (
    <div className='loginpage'>
      <div className="login-container">
        <form className="login-form" onSubmit={handleLogin}>
          <h3>Login</h3>
          <label>User Name</label>
          <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} />
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && (<p className='error-message'>{error}</p>)}
          <input className='login-btn' type="submit" value="Login" />
        </form>
        <button className='signup-btn' onClick={() => navigate('/signup')}>Sign Up</button>
      </div>
       
       {/* Display the LoggedInPopup when user logs in successfully */}
        <LoggedInPopup show={showPopup} onClose={() => setShowPopup(false)}/>
    </div>
  );
}
