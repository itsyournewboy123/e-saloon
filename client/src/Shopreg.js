import React, { useState } from 'react';
import './css/Shop.css';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Shopreg() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    ownerName: '',
    ownerEmail: '',
    password: '',
    contactEmail: '',
    mobileNumber: '',
    salonName: '',
    address: '',
    services: [],
    homeService: false
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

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
    } else if (type === 'radio') {
      setFormData({
        ...formData,
        homeService: value === 'yes'
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await axios.post(`${API_URL}/salons/register`, formData);
      
      alert('Salon registered successfully!');
      console.log('Salon:', response.data);
      
      // Reset form
      setFormData({
        ownerName: '',
        ownerEmail: '',
        password: '',
        contactEmail: '',
        mobileNumber: '',
        salonName: '',
        address: '',
        services: [],
        homeService: false
      });
      
      navigate('/home');
      
    } catch (error) {
      console.error('Registration error:', error);
      alert('Failed to register salon. Please try again.');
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
        </nav>
      </header>

      <section className="shop-register">
        <div className="register-box">
          <h2>Register Your Salon</h2>
          <p className="subtitle">
            Join our platform and grow your salon business
          </p>

          <form onSubmit={handleSubmit}>
            <h3>Owner Details</h3>
            <input 
              type="text" 
              name="ownerName"
              placeholder="Owner Name" 
              required 
              value={formData.ownerName}
              onChange={handleChange}
            />
            <input 
              type="email" 
              name="ownerEmail"
              placeholder="Owner Email" 
              required 
              value={formData.ownerEmail}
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

            <h3>Contact Details</h3>
            <input 
              type="tel" 
              name="mobileNumber"
              placeholder="Mobile Number" 
              required 
              value={formData.mobileNumber}
              onChange={handleChange}
            />
            <input 
              type="email" 
              name="contactEmail"
              placeholder="Contact Email" 
              required 
              value={formData.contactEmail}
              onChange={handleChange}
            />

            <h3>Salon Details</h3>
            <input 
              type="text" 
              name="salonName"
              placeholder="Salon Name" 
              required 
              value={formData.salonName}
              onChange={handleChange}
            />
            <textarea 
              name="address"
              placeholder="Salon Address" 
              rows="3" 
              required 
              value={formData.address}
              onChange={handleChange}
            />

            <h3>Services Offered</h3>
            <div className="checkbox-group">
              <label>
                <input 
                  type="checkbox" 
                  value="Hair Styling"
                  onChange={handleChange}
                  checked={formData.services.includes('Hair Styling')}
                /> Hair Styling
              </label>
              <label>
                <input 
                  type="checkbox" 
                  value="Facial & Skin Care"
                  onChange={handleChange}
                  checked={formData.services.includes('Facial & Skin Care')}
                /> Facial & Skin Care
              </label>
              <label>
                <input 
                  type="checkbox" 
                  value="Makeup Services"
                  onChange={handleChange}
                  checked={formData.services.includes('Makeup Services')}
                /> Makeup Services
              </label>
              <label>
                <input 
                  type="checkbox" 
                  value="Hair Spa"
                  onChange={handleChange}
                  checked={formData.services.includes('Hair Spa')}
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
                /> Yes
              </label>
              <label>
                <input 
                  type="radio" 
                  name="homeService" 
                  value="no"
                  onChange={handleChange}
                  checked={formData.homeService === false}
                /> No
              </label>
            </div>

            <button type="submit">Submit Registration</button>
          </form>
        </div>
      </section>
    </div>
  );
}

export default Shopreg;