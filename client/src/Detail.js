// Detail.js
import React from 'react';
import './css/Detail.css';
import { useNavigate, useParams } from 'react-router-dom';
import salonData from './data/salonData';

function Detail() {
  const navigate = useNavigate();
  const { id } = useParams(); // Get the salon ID from URL
  const salonId = parseInt(id);
  
  // Find the salon data based on ID
  const salon = salonData.find(s => s.id === salonId);
  
  // Handle case where salon is not found
  if (!salon) {
    return (
      <div>
        <h2>Salon not found</h2>
        <button onClick={() => navigate('/salons')}>Back to Salons</button>
      </div>
    );
  }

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
          
          <a onClick={() => navigate('/salons')}>Salons</a>
          

        </nav>
      </header>

      {/* SALON HEADER */}
      <section className="salon-header">
        <div className="salon-header-content">
          <h1>{salon.name}</h1>
          <p className="location">📍 {salon.location}</p>
          <p className="rating">⭐ {salon.rating} / 5 ({salon.reviewCount} reviews)</p>
          <p className="timing">🕒 Open: {salon.timing}</p>
        </div>

        <div className="salon-header-image">
          <img src={salon.image} alt="Salon Image" />
        </div>
      </section>

      {/* SALON DETAILS */}
      <section className="salon-details">
        {/* LEFT */}
        <div className="details-left">
          <h2>About Salon</h2>
          <p>{salon.description}</p>

          <h2>Services & Pricing</h2>
          {salon.services.map((service, index) => (
            <div className="service-item" key={index}>
              <span>{service.name}</span>
              <span>{service.price} · {service.duration}</span>
            </div>
          ))}
        </div>

        {/* RIGHT */}
        <div className="details-right">
          <div className="info-box">
            <h3>Salon Information</h3>
            <p>📍 {salon.address}</p>
            <p>📞 {salon.phone}</p>
            <p>✉️ {salon.email}</p>
          </div>

          <div className="info-box">
            <h3>Home Service</h3>
            <p className={salon.homeService ? "home-yes" : "home-no"}>
              {salon.homeService ? '🏠 Available' : '❌ Not Available'}
            </p>
          </div>

          <a href="#" className="btn book-btn" onClick={() => navigate('/book')}>
            Book Appointment
          </a>
        </div>
      </section>

      {/* CONTACT */}
      <section className="contact">
        <h2>Need Help?</h2>
        <p>📞 +91 98765 43210</p>
        <p>✉️ support@glowandstylesalon.com</p>
      </section>

      {/* FOOTER */}
      <footer>
        <p>© 2025 Glow & Style. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Detail;