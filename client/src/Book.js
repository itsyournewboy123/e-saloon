import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Book() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    customerName: '',
    email: '',
    phone: '',
    salon: '',
    service: '',
    stylist: 'Any Available',
    date: '',
    time: '',
    notes: '',
    promoCode: ''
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
      // Get userId from localStorage (assuming user is logged in)
      const user = JSON.parse(localStorage.getItem('user'));
      const appointmentData = {
        ...formData,
        userId: user?.id || 'guest'
      };

      const response = await axios.post(`${API_URL}/appointments/book`, appointmentData);
      
      alert('Appointment booked successfully!');
      console.log('Appointment:', response.data);
      
      // Reset form
      setFormData({
        customerName: '',
        email: '',
        phone: '',
        salon: '',
        service: '',
        stylist: 'Any Available',
        date: '',
        time: '',
        notes: '',
        promoCode: ''
      });
      
      // Navigate to confirmation or home page
      navigate('/home');
      
    } catch (error) {
      console.error('Booking error:', error);
      alert('Failed to book appointment. Please try again.');
    }
  };

  return (
    <div>
      <header className="navbar">
        <div className="logo">Studio29</div>
        <nav>
          <a href="/home">Home</a>
          <a href="/services">Services</a>
          <a href="/gallery">Gallery</a>
          <a href="/book-appointment" className="active">
            Book Appointment
          </a>
          <a href="/contact">Contact</a>
        </nav>
      </header>

      <section className="auth-container">
        <div className="auth-image">
          <div className="overlay">
            <h1>Studio29</h1>
            <p>Book your appointment easily and quickly</p>
          </div>
        </div>

        <div className="auth-form">
          <h2>Book Appointment</h2>
          <p className="subtitle">
            Fill the details below to reserve your slot
          </p>

          <form onSubmit={handleSubmit}>
            <input 
              type="text" 
              name="customerName"
              placeholder="Full Name" 
              required 
              value={formData.customerName}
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
              type="tel" 
              name="phone"
              placeholder="Phone Number" 
              required 
              value={formData.phone}
              onChange={handleChange}
            />

            <select 
              name="salon"
              required 
              value={formData.salon}
              onChange={handleChange}
            >
              <option value="">Select Salon</option>
              <option value="Studio29 - Downtown">Studio29 - Downtown</option>
              <option value="Studio29 - Uptown">Studio29 - Uptown</option>
            </select>

            <select 
              name="service"
              required 
              value={formData.service}
              onChange={handleChange}
            >
              <option value="">Select Service</option>
              <option value="Haircut">Haircut</option>
              <option value="Facial">Facial</option>
              <option value="Manicure">Manicure</option>
              <option value="Pedicure">Pedicure</option>
            </select>

            <select 
              name="stylist"
              value={formData.stylist}
              onChange={handleChange}
            >
              <option value="Any Available">Preferred Stylist (Optional)</option>
              <option value="Any Available">Any Available</option>
              <option value="Stylist A">Stylist A</option>
              <option value="Stylist B">Stylist B</option>
            </select>

            <input 
              type="date" 
              name="date"
              required 
              value={formData.date}
              onChange={handleChange}
            />
           

            <input 
              type="text" 
              name="notes"
              placeholder="Special Requests / Notes" 
              value={formData.notes}
              onChange={handleChange}
            />
           

            <button type="submit">Confirm Appointment</button>
          </form>
        </div>
      </section>
    </div>
  );
}

export default Book;