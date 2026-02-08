// Book.js
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { bookAppointment, getAllShops } from "./api";
import './css/Book.css';
import Navbar from './Navbar';

function Book() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    customerName: '',
    email: '',
    phone: '',
    salon: '',        // Will store salon _id
    salonName: '',    // For display/backend compatibility
    service: '',
    date: '',
    time: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [salons, setSalons] = useState([]);
  const [selectedSalon, setSelectedSalon] = useState(null);
  const [salonsLoading, setSalonsLoading] = useState(true);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [isSalonPreselected, setIsSalonPreselected] = useState(false);

  // Check login status and fetch user data
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (storedUser && token) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsLoggedIn(true);
        
        // Pre-fill user data
        setFormData(prev => ({
          ...prev,
          customerName: parsedUser.name || '',
          email: parsedUser.email || '',
          phone: parsedUser.phone || ''
        }));
      } catch (error) {
        console.error('Error parsing user data:', error);
        handleLogout();
      }
    } else {
      alert('Please login to book an appointment');
      navigate('/login', { state: { from: '/book' } });
    }
  }, [navigate]);

  // Fetch salons and handle pre-selection
  useEffect(() => {
    const fetchSalons = async () => {
      try {
        setSalonsLoading(true);
        const response = await getAllShops('limit=100');
        
        if (response.success && response.salons) {
          setSalons(response.salons);
          
          // Check if we came from SalonList with pre-selected salon
          if (location.state?.salonId) {
            const preselectedSalon = response.salons.find(
              salon => salon._id === location.state.salonId
            );
            
            if (preselectedSalon) {
              handleSalonPreselect(preselectedSalon);
              setIsSalonPreselected(true);
            } else {
              setError('Selected salon not found. Please choose another salon.');
            }
          }
        } else {
          setError('Failed to load salons. Please try again later.');
        }
      } catch (error) {
        console.error('Error fetching salons:', error);
        setError('Unable to load salons. Please check your connection.');
      } finally {
        setSalonsLoading(false);
      }
    };
    
    fetchSalons();
  }, [location.state]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setUser(null);
    navigate('/login');
  };

  const handleSalonPreselect = (salon) => {
    setSelectedSalon(salon);
    setFormData(prev => ({
      ...prev,
      salon: salon._id,
      salonName: salon.name
    }));
    setError('');
  };

  const handleServiceSelect = (service) => {
    setFormData(prev => ({
      ...prev,
      service: service.name
    }));
    setError('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!selectedSalon && !isSalonPreselected) {
      setError('Please select a salon');
      return;
    }
    
    if (!formData.service) {
      setError('Please select a service');
      return;
    }
    
    if (!formData.date || !formData.time) {
      setError('Please select date and time');
      return;
    }
    
    // Date validation
    const selectedDate = new Date(formData.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      setError('Please select a future date');
      return;
    }

    setLoading(true);
    setError('');
    setBookingSuccess(false);

    try {
      // Prepare appointment data
      const appointmentData = {
        customerName: formData.customerName,
        email: formData.email,
        phone: formData.phone,
        salon: formData.salonName,
        service: formData.service,
        date: formData.date,
        time: formData.time,
        notes: formData.notes,
        salonId: formData.salon
      };

      console.log('Booking appointment with data:', appointmentData);
      const response = await bookAppointment(appointmentData);
      
      if (response.success) {
        setBookingSuccess(true);
        setError('');
        
        // Reset form after 3 seconds
        setTimeout(() => {
          setFormData({
            customerName: user?.name || '',
            email: user?.email || '',
            phone: user?.phone || '',
            salon: '',
            salonName: '',
            service: '',
            date: '',
            time: '',
            notes: ''
          });
          setSelectedSalon(null);
          setBookingSuccess(false);
          navigate('/profile'); // Redirect to profile to see booking
        }, 3000);
      } else {
        setError(response.message || 'Failed to book appointment. Please try again.');
      }
    } catch (error) {
      console.error('Booking error:', error);
      setError(error.response?.data?.message || 'Failed to book appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isLoggedIn) {
    return null; // Redirect handled in useEffect
  }

  return (
    <div>
      <Navbar />
      <section className="auth-container">
        <div className="auth-image">
          <div className="overlay">
            <h1>E-Salon</h1>
            <p>Book your appointment easily and quickly</p>
          </div>
        </div>

        <div className="auth-form">
          <h2>Book Appointment</h2>
          <p className="subtitle">
            Fill the details below to reserve your slot at <strong>{selectedSalon?.name || 'your selected salon'}</strong>
          </p>
          
          <div className="user-info">
            👤 Logged in as: <strong>{user?.name}</strong> ({user?.email})
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
          
          {bookingSuccess && (
            <div className="success-message">
              ✅ Appointment booked successfully! Redirecting to your profile...
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Salon Information - HIDDEN if pre-selected */}
            {!isSalonPreselected && (
              <div className="form-group">
                <label>Select Salon *</label>
                {salonsLoading ? (
                  <div className="loading-select">Loading salons...</div>
                ) : salons.length === 0 ? (
                  <div className="no-salons">No salons available for booking. Please check back later.</div>
                ) : (
                  <div className="salon-select-container">
                    <select
                      value={selectedSalon?._id || ''}
                      onChange={(e) => {
                        const salon = salons.find(s => s._id === e.target.value);
                        if (salon) handleSalonPreselect(salon);
                      }}
                      disabled={loading}
                      required
                    >
                      <option value="">-- Choose a Salon --</option>
                      {salons.map(salon => (
                        <option key={salon._id} value={salon._id}>
                          {salon.name} • {salon.city} {salon.verified && '✅'}
                        </option>
                      ))}
                    </select>
                    
                    {selectedSalon && (
                      <div className="selected-salon-info">
                        <div className="salon-header">
                          <h4>{selectedSalon.name}</h4>
                          {selectedSalon.verified && <span className="verified-badge">Verified</span>}
                        </div>
                        <p className="salon-location">📍 {selectedSalon.address}</p>
                        <p className="salon-timing">🕒 {selectedSalon.timing || '9:00 AM - 8:00 PM'}</p>
                        <div className="salon-rating">
                          ⭐ {(selectedSalon.rating || 0).toFixed(1)} ({selectedSalon.reviewCount || 0} reviews)
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Salon Info Display (always shown when pre-selected) */}
            {isSalonPreselected && selectedSalon && (
              <div className="form-group preselected-salon">
                <label>Booking at</label>
                <div className="salon-info-card">
                  <h3>{selectedSalon.name}</h3>
                  <div className="salon-meta">
                    <span className="salon-location">📍 {selectedSalon.address}</span>
                    <span className="salon-timing">🕒 {selectedSalon.timing || '9:00 AM - 8:00 PM'}</span>
                    <div className="salon-rating">
                      ⭐ {(selectedSalon.rating || 0).toFixed(1)} ({selectedSalon.reviewCount || 0} reviews)
                    </div>
                  </div>
                  {selectedSalon.verified && (
                    <span className="verified-badge large">✅ Verified Salon</span>
                  )}
                </div>
              </div>
            )}

            {/* Service Selection */}
            <div className="form-group">
              <label>Select Service *</label>
              {selectedSalon ? (
                <div className="services-grid">
                  {selectedSalon.services && selectedSalon.services.length > 0 ? (
                    selectedSalon.services.map((service, index) => (
                      <div
                        key={index}
                        className={`service-card ${formData.service === service.name ? 'selected' : ''}`}
                        onClick={() => handleServiceSelect(service)}
                      >
                        <h4>{service.name}</h4>
                        <div className="service-details">
                          <span className="service-price">💰 {service.price || 'Contact for price'}</span>
                          <span className="service-duration">⏱️ {service.duration || 'Duration varies'}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="no-services">No services available for this salon</p>
                  )}
                </div>
              ) : (
                <div className="select-salon-first">
                  {isSalonPreselected ? 
                    'Loading services...' : 
                    'Please select a salon first to view available services'
                  }
                </div>
              )}
            </div>

            {/* Date and Time */}
            <div className="form-row">
              <div className="form-group half">
                <label>Date *</label>
                <input 
                  type="date" 
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  disabled={loading}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              
              <div className="form-group half">
                <label>Time *</label>
                <input 
                  type="time" 
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  disabled={loading}
                  min="09:00"
                  max="21:00"
                  required
                />
              </div>
            </div>

            {/* Contact Details (pre-filled but editable) */}
            <div className="form-row">
              <div className="form-group half">
                <label>Full Name *</label>
                <input 
                  type="text" 
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />
              </div>
              
              <div className="form-group half">
                <label>Email Address *</label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />
              </div>
            </div>
            
            <div className="form-group">
              <label>Phone Number *</label>
              <input 
                type="tel" 
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={loading}
                required
                pattern="[0-9]{10}"
              />
            </div>

            {/* Special Requests */}
            <div className="form-group">
              <label>Special Requests / Notes</label>
              <textarea 
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                disabled={loading}
                rows="3"
                placeholder="Any special requests for your appointment?"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading || bookingSuccess || salonsLoading || !selectedSalon}
              className="submit-btn"
            >
              {loading ? 'Booking Appointment...' : 
               bookingSuccess ? '✅ Booked Successfully!' : 
               'Confirm Appointment'}
            </button>
            
            {!isSalonPreselected && (
              <p className="form-note">
                <strong>Note:</strong> You can also select a salon directly from the Salon List page for faster booking!
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}

export default Book;