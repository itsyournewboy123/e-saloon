import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { bookAppointment } from "./api";
import './css/Book.css';

function Book() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    customerName: '',
    email: '',
    phone: '',
    salon: '',
    service: '',
    date: '',
    time: '',
    notes: ''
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
      // Get userId from localStorage
      const user = JSON.parse(localStorage.getItem('user'));
      const appointmentData = {
        ...formData,
        userId: user?.id || 'guest'
      };

      console.log('Sending appointment data:', appointmentData);
      
      // Use the imported function
      const response = await bookAppointment(appointmentData);
      
      if (response.success) {
        alert('Appointment booked successfully!');
        
        // Reset form
        setFormData({
          customerName: '',
          email: '',
          phone: '',
          salon: '',
          service: '',
          date: '',
          time: '',
          notes: ''
        });
        
        navigate('/home');
      } else {
        setError(response.message || 'Failed to book appointment');
      }
      
    } catch (error) {
      console.error('Booking error:', error);
      setError(error.message || 'Failed to book appointment. Please try again.');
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
          <a onClick={() => navigate('/book')} className="active">
            Book Appointment
          </a>
        </nav>
      </header>

      <section className="auth-container">
        <div className="auth-image">
          <div className="overlay">
            <h1>Glow & Style</h1>
            <p>Book your appointment easily and quickly</p>
          </div>
        </div>

        <div className="auth-form">
          <h2>Book Appointment</h2>
          <p className="subtitle">
            Fill the details below to reserve your slot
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
            <input 
              type="text" 
              name="customerName"
              placeholder="Full Name" 
              required 
              value={formData.customerName}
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
              type="tel" 
              name="phone"
              placeholder="Phone Number" 
              required 
              value={formData.phone}
              onChange={handleChange}
              disabled={loading}
            />

            <select 
              name="salon"
              required 
              value={formData.salon}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="">Select Salon</option>
              <option value="Glow & Style - Downtown">Glow & Style - Downtown</option>
              <option value="Glow & Style - Uptown">Glow & Style - Uptown</option>
              <option value="Glow & Style - Westside">Glow & Style - Westside</option>
            </select>

            <select 
              name="service"
              required 
              value={formData.service}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="">Select Service</option>
              <option value="Haircut">Haircut</option>
              <option value="Facial">Facial</option>
              <option value="Manicure">Manicure</option>
              <option value="Pedicure">Pedicure</option>
              <option value="Hair Coloring">Hair Coloring</option>
              <option value="Hair Spa">Hair Spa</option>
              <option value="Makeup">Makeup</option>
            </select>

            <input 
              type="date" 
              name="date"
              required 
              value={formData.date}
              onChange={handleChange}
              disabled={loading}
            />

            <input 
              type="time" 
              name="time"
              required 
              value={formData.time}
              onChange={handleChange}
              disabled={loading}
            />

            <textarea 
              name="notes"
              placeholder="Special Requests / Notes" 
              value={formData.notes}
              onChange={handleChange}
              disabled={loading}
              rows="3"
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Booking...' : 'Confirm Appointment'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

export default Book;