// src/AdminLogin.js
import React, { useState } from 'react';
import './css/Admin.css';
import { useNavigate } from 'react-router-dom';
import { adminLogin } from './api';

function AdminLogin() {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      console.log('Attempting admin login...');
      const response = await adminLogin(credentials);
      
      if (response.success && response.token) {
        console.log('Admin login successful!');
        // Token is automatically stored in localStorage by adminLogin function
        setTimeout(() => {
          navigate('/admin');
        }, 500);
      } else {
        setError(response.message || 'Invalid admin credentials');
        setLoading(false);
      }
    } catch (error) {
      console.error('Admin login error:', error);
      setError('Login failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-box">
        <div className="login-logo">
          <img
            src="/images/ed.png"
            alt="E-Saloon Logo"
            style={{ height: '60px', marginBottom: '20px' }}
          />
        </div>
        
        <h1>E-Salon Admin Portal</h1>
        <p className="login-subtitle">
          Enter your credentials to access the admin dashboard
        </p>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={credentials.username}
              onChange={handleChange}
              placeholder="Enter admin username"
              required
              disabled={loading}
            />
          </div>
        
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={credentials.password}
              onChange={handleChange}
              placeholder="Enter password"
              required
              disabled={loading}
            />
          </div>
        
          <button type="submit" disabled={loading} className="login-btn">
            {loading ? 'Logging in...' : 'Login to Admin'}
          </button>
        </form>
        
        <div className="login-footer">
          <p>For demo purposes, use:</p>
          <p><strong>Username:</strong> admin</p>
          <p><strong>Password:</strong> admin123</p>
          <p className="note">⚠️ Change these in production!</p>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;