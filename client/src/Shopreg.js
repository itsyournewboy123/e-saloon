import React, { useState } from 'react';
import './css/Shop.css';
import { useNavigate } from 'react-router-dom';
import { registerSalon } from './api';

function Shopreg() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    ownerName: '',
    ownerEmail: '',
    password: '',
    mobileNumber: '',
    salonName: '',
    address: '',
    services: [],
    homeService: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => {
        const services = [...prev.services];
        if (checked) {
          services.push(value);
        } else {
          const index = services.indexOf(value);
          if (index > -1) services.splice(index, 1);
        }
        return { ...prev, services };
      });
    } else if (name === 'homeService') {
      setFormData(prev => ({
        ...prev,
        homeService: value === 'yes'
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      console.log('Sending salon data:', formData);
      
      // Use the imported function
      const response = await registerSalon(formData);
      
      if (response.success) {
        alert('Salon registered successfully!');
        
        // Reset form
        setFormData({
          ownerName: '',
          ownerEmail: '',
          password: '',
          mobileNumber: '',
          salonName: '',
          address: '',
          services: [],
          homeService: false
        });
        
        navigate('/home');
      } else {
        setError(response.message || 'Failed to register salon');
      }
      
    } catch (error) {
      console.error('Registration error:', error);
      setError(error.message || 'Failed to register salon. Please try again.');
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

      <section className="shop-register">
        <div className="register-box">
          <h2>Register Your Salon</h2>
          <p className="subtitle">
            Join our platform and grow your salon business
          </p>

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
            <h3>Owner Details</h3>
            <input 
              type="text" 
              name="ownerName"
              placeholder="Owner Name" 
              required 
              value={formData.ownerName}
              onChange={handleChange}
              disabled={loading}
            />
            <input 
              type="email" 
              name="ownerEmail"
              placeholder="Owner Email" 
              required 
              value={formData.ownerEmail}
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

            <h3>Contact Details</h3>
            <input 
              type="tel" 
              name="mobileNumber"
              placeholder="Mobile Number" 
              required 
              value={formData.mobileNumber}
              onChange={handleChange}
              disabled={loading}
            />

            <h3>Salon Details</h3>
            <input 
              type="text" 
              name="salonName"
              placeholder="Salon Name" 
              required 
              value={formData.salonName}
              onChange={handleChange}
              disabled={loading}
            />
            <textarea 
              name="address"
              placeholder="Salon Address" 
              rows="3" 
              required 
              value={formData.address}
              onChange={handleChange}
              disabled={loading}
            />

            <h3>Services Offered</h3>
            <div className="checkbox-group">
              <label>
                <input 
                  type="checkbox" 
                  value="Hair Styling"
                  onChange={handleChange}
                  checked={formData.services.includes('Hair Styling')}
                  disabled={loading}
                /> Hair Styling
              </label>
              <label>
                <input 
                  type="checkbox" 
                  value="Facial & Skin Care"
                  onChange={handleChange}
                  checked={formData.services.includes('Facial & Skin Care')}
                  disabled={loading}
                /> Facial & Skin Care
              </label>
              <label>
                <input 
                  type="checkbox" 
                  value="Makeup Services"
                  onChange={handleChange}
                  checked={formData.services.includes('Makeup Services')}
                  disabled={loading}
                /> Makeup Services
              </label>
              <label>
                <input 
                  type="checkbox" 
                  value="Hair Spa"
                  onChange={handleChange}
                  checked={formData.services.includes('Hair Spa')}
                  disabled={loading}
                /> Hair Spa
              </label>
            </div>

            <h3>Home Service Available?</h3>
            <div className="radio-group">
              <label>
                <input 
                  type="radio" 
                  name="homeService" 
                  value="yes"
                  onChange={handleChange}
                  checked={formData.homeService === true}
                  disabled={loading}
                /> Yes
              </label>
              <label>
                <input 
                  type="radio" 
                  name="homeService" 
                  value="no"
                  onChange={handleChange}
                  checked={formData.homeService === false}
                  disabled={loading}
                /> No
              </label>
            </div>

            <button type="submit" disabled={loading}>
              {loading ? 'Registering...' : 'Submit Registration'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

export default Shopreg;