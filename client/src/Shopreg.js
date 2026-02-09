import React, { useState } from 'react';
import './css/Shop.css';
import { useNavigate } from 'react-router-dom';
import { registerSalon } from './api';
import Navbar from './Navbar';

function Shopreg() {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    ownerName: '',
    ownerEmail: '',
    password: '',
    mobileNumber: '',
    salonName: '',
    address: '',
    city: '',
    location: '',
    description: '',
    image: '',
    timing: '9:00 AM - 8:00 PM',
    services: [],
    homeService: false
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [serviceInputs, setServiceInputs] = useState([{ name: '', price: '', duration: '' }]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name === 'homeService') {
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

  const handleServiceChange = (index, field, value) => {
    const newServices = [...serviceInputs];
    newServices[index][field] = value;
    setServiceInputs(newServices);
  };

  const addService = () => {
    setServiceInputs([...serviceInputs, { name: '', price: '', duration: '' }]);
  };

  const removeService = (index) => {
    if (serviceInputs.length > 1) {
      const newServices = [...serviceInputs];
      newServices.splice(index, 1);
      setServiceInputs(newServices);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Validate required fields
    if (!formData.ownerName || !formData.ownerEmail || !formData.password || 
        !formData.mobileNumber || !formData.salonName || !formData.address) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.ownerEmail)) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }
    
    // Validate phone number (basic validation)
    if (formData.mobileNumber.length < 10) {
      setError('Please enter a valid mobile number');
      setLoading(false);
      return;
    }
    
    // Validate password strength
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }
    
    // Validate at least one service is added
    const validServices = serviceInputs.filter(s => s.name.trim() !== '');
    if (validServices.length === 0) {
      setError('Please add at least one service');
      setLoading(false);
      return;
    }
    
    try {
      console.log('Sending salon data:', formData);
      
      // Prepare salon data with all fields
      const salonData = {
        ownerName: formData.ownerName,
        ownerEmail: formData.ownerEmail,
        password: formData.password,
        mobileNumber: formData.mobileNumber,
        salonName: formData.salonName,
        address: formData.address,
        city: formData.city || formData.address.split(',').pop().trim() || 'Unknown',
        location: formData.location || formData.address,
        description: formData.description,
        image: formData.image,
        timing: formData.timing,
        services: validServices,
        homeService: formData.homeService
      };
      
      console.log('Final salon data:', salonData);
      
      const response = await registerSalon(salonData);
      
      if (response.success) {
        alert('✅ Salon registered successfully!');
        
        // Reset form
        setFormData({
          ownerName: '',
          ownerEmail: '',
          password: '',
          mobileNumber: '',
          salonName: '',
          address: '',
          city: '',
          location: '',
          description: '',
          image: '',
          timing: '9:00 AM - 8:00 PM',
          services: [],
          homeService: false
        });
        
        setServiceInputs([{ name: '', price: '', duration: '' }]);
        
        // Navigate to SalonList which will show the new salon
        navigate('/salons');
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
      <Navbar />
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
              padding: '15px',
              borderRadius: '8px',
              marginBottom: '20px',
              borderLeft: '4px solid #c33'
            }}>
              <strong>❌ Error:</strong> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Owner Details Section */}
            <div className="form-section">
              <h3>👤 Owner Details</h3>
              <input 
                type="text" 
                name="ownerName"
                placeholder="Owner Name *" 
                required 
                value={formData.ownerName}
                onChange={handleChange}
                disabled={loading}
              />
              <input 
                type="email" 
                name="ownerEmail"
                placeholder="Owner Email *" 
                required 
                value={formData.ownerEmail}
                onChange={handleChange}
                disabled={loading}
              />
              <input 
                type="password" 
                name="password"
                placeholder="Password (min 6 characters) *" 
                required 
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
                minLength="6"
              />
              <input 
                type="tel" 
                name="mobileNumber"
                placeholder="Mobile Number *" 
                required 
                value={formData.mobileNumber}
                onChange={handleChange}
                disabled={loading}
                pattern="[0-9]{10,}"
              />
            </div>

            {/* Salon Basic Information Section */}
            <div className="form-section">
              <h3>🏢 Salon Information</h3>
              <input 
                type="text" 
                name="salonName"
                placeholder="Salon Name *" 
                required 
                value={formData.salonName}
                onChange={handleChange}
                disabled={loading}
              />
              <input 
                type="text" 
                name="city"
                placeholder="City (e.g., Delhi, Mumbai, Bangalore)" 
                value={formData.city}
                onChange={handleChange}
                disabled={loading}
              />
              <input 
                type="text" 
                name="location"
                placeholder="Location/Area (e.g., Connaught Place, MG Road)" 
                value={formData.location}
                onChange={handleChange}
                disabled={loading}
              />
              <textarea 
                name="address"
                placeholder="Full Address *" 
                rows="3" 
                required 
                value={formData.address}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            {/* Salon Description & Image Section */}
            <div className="form-section">
              <h3>📝 Salon Description</h3>
              <textarea 
                name="description"
                placeholder="Describe your salon, services, and what makes you unique (max 500 characters)" 
                rows="4"
                maxLength="500"
                value={formData.description}
                onChange={handleChange}
                disabled={loading}
              />
              
              <input 
                type="url" 
                name="image"
                placeholder="Salon Image URL (optional)" 
                value={formData.image}
                onChange={handleChange}
                disabled={loading}
              />
              <small style={{ color: '#666', display: 'block', marginTop: '-10px', marginBottom: '15px' }}>
                Upload your salon image to a hosting service (like ImgBB, Cloudinary) and paste the URL here
              </small>
            </div>

            {/* Business Hours Section */}
            <div className="form-section">
              <h3>🕒 Business Hours</h3>
              <input 
                type="text" 
                name="timing"
                placeholder="Business Hours (e.g., 9:00 AM - 8:00 PM)" 
                value={formData.timing}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            {/* Services Section */}
            <div className="form-section">
              <h3>💇 Services Offered</h3>
              <p style={{ fontSize: '14px', color: '#d7c6c6', marginBottom: '15px' }}>
                Add your services with pricing and duration
              </p>
              
              {serviceInputs.map((service, index) => (
                <div key={index} className="service-input-group" style={{ 
                  marginBottom: '15px', 
                  padding: '15px', 
                  backgroundColor: '#171010', 
                  borderRadius: '8px',
                  border: '1px solid #7e7c7c'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <strong>Service #{index + 1}</strong>
                    {serviceInputs.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => removeService(index)}
                        style={{ 
                          background: '#ff4444', 
                          color: 'white', 
                          border: 'none', 
                          padding: '5px 10px', 
                          borderRadius: '4px',
                          cursor: 'pointer'
                        }}
                        disabled={loading}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  
                  <input 
                    type="text" 
                    placeholder="Service Name (e.g., Haircut, Facial)" 
                    value={service.name}
                    onChange={(e) => handleServiceChange(index, 'name', e.target.value)}
                    required
                    disabled={loading}
                    style={{ marginBottom: '10px' }}
                  />
                  <input 
                    type="text" 
                    placeholder="Price (e.g., ₹500, ₹1000-1500)" 
                    value={service.price}
                    onChange={(e) => handleServiceChange(index, 'price', e.target.value)}
                    required
                    disabled={loading}
                    style={{ marginBottom: '10px' }}
                  />
                  <input 
                    type="text" 
                    placeholder="Duration (e.g., 30 mins, 1 hour)" 
                    value={service.duration}
                    onChange={(e) => handleServiceChange(index, 'duration', e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              ))}
              
              <button 
                type="button" 
                onClick={addService}
                style={{ 
                  width: '100%', 
                  padding: '10px', 
                  background: '#0b0d0b', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '5px',
                  cursor: 'pointer',
                  marginTop: '10px',
                  fontSize: '14px'
                }}
                disabled={loading}
              >
                ➕ Add Another Service
              </button>
            </div>

            {/* Additional Options Section */}
            <div className="form-section">
              <h3>🏠 Home Service Available?</h3>
              <div className="radio-group" style={{ display: 'flex', gap: '30px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input 
                    type="radio" 
                    name="homeService" 
                    value="yes"
                    onChange={handleChange}
                    checked={formData.homeService === true}
                    disabled={loading}
                  /> 
                  <span>Yes, we provide home service</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input 
                    type="radio" 
                    name="homeService" 
                    value="no"
                    onChange={handleChange}
                    checked={formData.homeService === false}
                    disabled={loading}
                  /> 
                  <span>No, only in-salon service</span>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={loading}
              style={{
                width: '100%',
                padding: '15px',
                background: loading ? '#ccc' : '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: loading ? 'not-allowed' : 'pointer',
                marginTop: '20px'
              }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                  <span className="spinner" style={{ 
                    width: '20px', 
                    height: '20px', 
                    border: '3px solid #fff', 
                    borderTop: '3px solid transparent', 
                    borderRadius: '50%', 
                    animation: 'spin 1s linear infinite' 
                  }} />
                  Registering Your Salon...
                </span>
              ) : '✅ Submit Registration'}
            </button>
          </form>
          
          <p style={{ marginTop: '20px', fontSize: '14px', color: '#666', textAlign: 'center' }}>
            <strong>*</strong> Required fields
          </p>
        </div>
      </section>
      
      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default Shopreg;