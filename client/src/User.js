import React, { useState } from 'react';
import './css/Login.css';
import { useNavigate } from 'react-router-dom';
import { registerUser } from './api';

function User() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await registerUser(formData);
      
      if (response.success) {
        alert('Registration successful! Please login.');
        navigate('/login');
      } else {
        setError(response.message || 'Registration failed');
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <header className="navbar">
         <div className="logo">
    <img 
      src="/images/ed.png" 
      alt="E-Saloon Logo" 
      className="logo-image"
      style={{ height: '50px', marginRight: '10px' }}
    />
    
  </div>
        <nav>
          <a onClick={() => navigate('/home')}>Home</a>
          <a onClick={() => navigate('/services')}>Services</a>
          <a onClick={() => navigate('/salons')}>Salons</a>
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
          <p className="subtitle">Create your account to get started</p>

          {error && (
            <div className="error-message" style={{
              backgroundColor: '#fee',
              color: '#c33',
              padding: '10px',
              borderRadius: '5px',
              marginBottom: '15px',
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <input 
              type="text" 
              name="name"
              placeholder="Full Name" 
              required 
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
            />
            <input 
              type="tel" 
              name="phone"
              placeholder="Mobile Number" 
              required 
              value={formData.phone}
              onChange={handleChange}
              disabled={loading}
            />
            <input 
              type="email" 
              name="email"
              placeholder="Email Address" 
              required 
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
            />
            <input 
              type="password" 
              name="password"
              placeholder="Password" 
              required 
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Registering...' : 'Register'}
            </button>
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