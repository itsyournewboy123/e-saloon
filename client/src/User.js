import React, { useState } from 'react';
import './css/Login.css';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function User() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: ''
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await axios.post(`${API_URL}/users/register`, formData);
      
      alert('Registration successful! Please login.');
      navigate('/login');
      
    } catch (error) {
      console.error('Registration error:', error);
      alert(error.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div>
      <header className="navbar">
        <div className="logo">Glow & Style</div>
        <nav>
          <a onClick={() => navigate('/home')}>Home</a>
          <a onClick={() => navigate('/services')}>Services</a>
          <a onClick={() => navigate('/salons')}>Salons</a>
          <a href="gallery.html">Gallery</a>
          <a href="contact.html">Contact</a>
        </nav>
      </header>

      <section className="auth-container">
        <div className="auth-image">
          <div className="overlay">
            <h1>Join Glow & Style</h1>
            <p>Be part of a premium salon experience.</p>
          </div>
        </div>

        <div className="auth-form">
          <h2>Register</h2>
          <p className="subtitle">
            Create your account to get started
          </p>

          <form onSubmit={handleSubmit}>
            <input 
              type="text" 
              name="name"
              placeholder="Full Name" 
              required 
              value={formData.name}
              onChange={handleChange}
            />
            <input 
              type="tel" 
              name="phone"
              placeholder="Mobile Number" 
              required 
              value={formData.phone}
              onChange={handleChange}
            />
            <input 
              type="email" 
              name="email"
              placeholder="Email Address" 
              required 
              value={formData.email}
              onChange={handleChange}
            />
            <input 
              type="password" 
              name="password"
              placeholder="Password" 
              required 
              value={formData.password}
              onChange={handleChange}
            />

            <button type="submit">Register</button>
          </form>

          <p className="switch">
            Already have an account? <a onClick={() => navigate('/login')}>Login</a>
          </p>
        </div>
      </section>
    </div>
  );
}

export default User;