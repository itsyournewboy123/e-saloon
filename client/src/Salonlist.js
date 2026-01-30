// SalonList.js
import React from 'react';
import './css/Salons.css';
import { useNavigate } from 'react-router-dom';
import salonData from './data/salonData';

function SalonList() {
  const navigate = useNavigate();

  return (
    <div>
      {/* NAVBAR */}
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
         
         
        </nav>
      </header>

      {/* PAGE TITLE */}
      <section className="page-title">
        <h1>Available Salons</h1>
        <p>Discover the best salons near you</p>
      </section>

      {/* SALON LIST */}
      <section className="salon-list">
        {salonData.map((salon) => (
          <div className="salon-card" key={salon.id}>
            <img src={salon.image} alt="Salon Image" />
            <div className="salon-info">
              <h3>{salon.name}</h3>
              <p className="city">📍 {salon.city}</p>
              <p className="rating">⭐ {salon.rating} / 5</p>
              <p className={`home-service ${salon.homeService ? '' : 'no'}`}>
                {salon.homeService ? '🏠 Home Service Available' : '❌ Home Service Not Available'}
              </p>
              {/* Pass salon ID in URL */}
              <a className="btn" onClick={() => navigate(`/detail/${salon.id}`)}>
                View Details
              </a>
            </div>
          </div>
        ))}
      </section>

      {/* CONTACT */}
      <section className="contact">
        <h2>Contact Us</h2>
        <p>📍 Main Market Road, Your City, India</p>
        <p>📞 +91 98765 43210</p>
        <p>✉️ info@glowandstylesalon.com</p>
      </section>

      {/* FOOTER */}
      <footer>
        <p>© 2025 Glow & Style. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default SalonList;