import React, { useState } from 'react';
import './css/Login.css';
import { useNavigate } from 'react-router-dom';
import { loginUser } from './api';

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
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
      const response = await loginUser(formData);
      
      if (response.success) {
        localStorage.setItem('user', JSON.stringify(response.user));
        alert('Login successful!');
        navigate('/salons');
      } else {
        setError(response.message || 'Login failed');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Login failed. Please try again.');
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
            <h1>We show your skin, hair, and body the care they deserve.</h1>
            <p>Where Tranquility Meets Transformation.</p>
          </div>
        </div>

        <div className="auth-form">
          <h2>Login</h2>
          <p className="subtitle">Welcome back! Please login to your account.</p>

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
              type="email" 
              name="email"
              placeholder="Email" 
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
            <button type="submit" disabled={loading} >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="switch">
            Don't have an account? <a onClick={() => navigate('/register')}>Register</a>
          </p>
        </div>
      </section>
    </div>
  );
}

export default Login;