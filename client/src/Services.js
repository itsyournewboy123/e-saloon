
// src/Services.js
import React from 'react';
import './css/Services.css';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';

function Services() {
  const navigate = useNavigate();

  const servicesData = {
    men: [
      { id: 1, name: 'Haircut & Styling', description: 'Trendy haircuts & professional styling', price: '₹500-₹1500', duration: '30-45 mins' },
      { id: 2, name: 'Beard Grooming', description: 'Beard trimming, shaping & spa', price: '₹300-₹800', duration: '20-30 mins' },
      { id: 3, name: 'Hair Color', description: 'Global color, highlights & grey coverage', price: '₹1000-₹5000', duration: '60-90 mins' },
      { id: 4, name: 'Facial', description: 'Skin rejuvenation & cleansing', price: '₹800-₹2500', duration: '45-60 mins' },
      { id: 5, name: 'Hair Spa', description: 'Deep conditioning & treatment', price: '₹1200-₹3000', duration: '60 mins' },
      { id: 6, name: 'Manicure', description: 'Nail care & grooming', price: '₹400-₹1000', duration: '30 mins' }
    ],
    women: [
      { id: 7, name: 'Haircut & Styling', description: 'Layer cuts, blow-dry & hair styling', price: '₹600-₹2000', duration: '45-60 mins' },
      { id: 8, name: 'Hair Treatments', description: 'Smoothening, keratin & spa', price: '₹2000-₹8000', duration: '90-120 mins' },
      { id: 9, name: 'Facial & Cleanup', description: 'Glow facials & skin treatments', price: '₹1000-₹3500', duration: '60 mins' },
      { id: 10, name: 'Makeup', description: 'Party, bridal & engagement makeup', price: '₹2000-₹15000', duration: '60-120 mins' },
      { id: 11, name: 'Waxing', description: 'Full body waxing services', price: '₹500-₹3000', duration: '30-60 mins' },
      { id: 12, name: 'Pedicure', description: 'Foot care & nail art', price: '₹600-₹1500', duration: '45 mins' }
    ],
    unisex: [
      { id: 13, name: 'Threading', description: 'Eyebrow shaping & facial threading', price: '₹100-₹500', duration: '15-30 mins' },
      { id: 14, name: 'Massage Therapy', description: 'Relaxation & therapeutic massage', price: '₹1500-₹4000', duration: '60 mins' },
      { id: 15, name: 'Bridal Packages', description: 'Complete bridal makeover packages', price: '₹10000-₹50000', duration: '3-6 hours' },
      { id: 16, name: 'Kids Haircut', description: 'Special haircuts for children', price: '₹300-₹800', duration: '20-30 mins' }
    ]
  };

  return (
    <div>
      <Navbar />
      
      {/* HERO SECTION */}
      <section className="services-hero">
        <div className="hero-content">
          <h1>Our Premium Services</h1>
          <p>Experience luxury and professionalism with our wide range of services</p>
        </div>
      </section>

      {/* MEN SERVICES */}
      <section className="services-section">
        <div className="section-header">
          <h2>For Men</h2>
          <p>Grooming services tailored for modern gentlemen</p>
        </div>
        
        <div className="services-grid">
          {servicesData.men.map(service => (
            <div key={service.id} className="service-card">
              <div className="service-icon">✂️</div>
              <h3>{service.name}</h3>
              <p>{service.description}</p>
              <div className="service-details">
                <span className="price">{service.price}</span>
                <span className="duration">{service.duration}</span>
              </div>
              <button 
                className="book-service-btn"
                onClick={() => navigate('/book')}
              >
                Book Now
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* WOMEN SERVICES */}
      <section className="services-section women">
        <div className="section-header">
          <h2>For Women</h2>
          <p>Beauty treatments for the elegant woman</p>
        </div>
        
        <div className="services-grid">
          {servicesData.women.map(service => (
            <div key={service.id} className="service-card">
              <div className="service-icon">💅</div>
              <h3>{service.name}</h3>
              <p>{service.description}</p>
              <div className="service-details">
                <span className="price">{service.price}</span>
                <span className="duration">{service.duration}</span>
              </div>
              <button 
                className="book-service-btn"
                onClick={() => navigate('/book')}
              >
                Book Now
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* UNISEX SERVICES */}
      <section className="services-section unisex">
        <div className="section-header">
          <h2>Unisex Services</h2>
          <p>Services for everyone</p>
        </div>
        
        <div className="services-grid">
          {servicesData.unisex.map(service => (
            <div key={service.id} className="service-card">
              <div className="service-icon">🌟</div>
              <h3>{service.name}</h3>
              <p>{service.description}</p>
              <div className="service-details">
                <span className="price">{service.price}</span>
                <span className="duration">{service.duration}</span>
              </div>
              <button 
                className="book-service-btn"
                onClick={() => navigate('/book')}
              >
                Book Now
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="services-cta">
        <h2>Ready for Your Transformation?</h2>
        <p>Book an appointment today and experience premium salon services</p>
        <button 
          className="cta-btn"
          onClick={() => navigate('/book')}
        >
          Book Your Appointment
        </button>
      </section>
    </div>
  );
}

export default Services;