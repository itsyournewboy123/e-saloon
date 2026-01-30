import React from 'react';
import './css/Home.css';
import galleryData from './data/gallaryData';
import { useNavigate} from 'react-router-dom';

function Home() {

  const navigate = useNavigate();

  return (
    <div>
      
{/* NAV BAR */}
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
    <a onClick={() => navigate('/')}>Home</a>
    <a onClick={() => navigate('/services')}>Services</a>
    <a onClick={() => navigate('/salons')}>Salon List</a>
    <a href="#gallery">Gallery</a>
    <a href="#contact">Contact</a>
    {/* SIGN IN BUTTON */}
    <a className="sign-in-btn" onClick={() => navigate('/login')}>Log in</a>
  </nav>
</header>
      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <h1>Premium Unisex Salon</h1>
          <p>Hair • Skin • Beauty • Relaxation</p>
          <a href="#" className="btn" onClick={() => navigate('/salons')}>Book Your Appointment</a>
        </div>
      </section>

      {/* ABOUT */}
      <section className="about" id="about">
        <div className="about-container">
          <div className="about-text">
            <h2>About Our Salon</h2>
            <p>
              E salons & services is a modern unisex salon offering professional
              grooming and beauty services for men and women. With experienced
              stylists, premium products, and a relaxing environment, we focus
              on enhancing your confidence and personal style.
            </p>
            <p>
              Our mission is to deliver high-quality salon services that make
              every client feel refreshed, confident, and satisfied.
            </p>
          </div>
         
        </div>
      </section>

      {/* SEARCH SECTION */}
      <section className="search-section" id="search">
        <h2>Find a Service or Salon</h2>
        <p>Search for services, salons, or locations near you</p>
        <form className="search-box">
          
          <button type="submit" onClick={()=>navigate('/salons')}>Search</button>
        </form>
      </section>

      {/* SERVICES */}
      
      <section className="services" id="services">
        <h2>Our Services</h2>
          {/* MEN SERVICES */}
      <section className="services-section">
        <h2>Men Services</h2>

        <div className="services-grid">
          <div className="service-card">
            <h3>Haircut & Styling</h3>
            <p>Trendy haircuts & professional styling</p>
          </div>
          <div className="service-card">
            <h3>Beard Grooming</h3>
            <p>Beard trimming, shaping & spa</p>
          </div>
          <div className="service-card">
            <h3>Hair Color</h3>
            <p>Global color, highlights & grey coverage</p>
          </div>
          <div className="service-card">
            <h3>Facial</h3>
            <p>Skin rejuvenation & cleansing</p>
          </div>
        </div>
      </section>

      {/* WOMEN SERVICES */}
      <section className="services-section dark">
        <h2>Women Services</h2>

        <div className="services-grid">
          <div className="service-card">
            <h3>Haircut & Styling</h3>
            <p>Layer cuts, blow-dry & hair styling</p>
          </div>
          <div className="service-card">
            <h3>Hair Treatments</h3>
            <p>Smoothening, keratin & spa</p>
          </div>
          <div className="service-card">
            <h3>Facial & Cleanup</h3>
            <p>Glow facials & skin treatments</p>
          </div>
          <div className="service-card">
            <h3>Makeup</h3>
            <p>Party, bridal & engagement makeup</p>
          </div>
        </div>
      </section>

       
        
      </section>

    <section className="gallery" id="gallery">
      <h2>Our Gallery</h2>
      <p className="gallery-subtitle">
        A glimpse of our salon work, styles, and happy moments
      </p>
      <div className="gallery-grid">
        {galleryData.map((item) => (
          <div className="gallery-item" key={item.id}>
            <img 
              src={item.src} 
              alt={item.alt} 
              loading="lazy" // For better performance
            />
          </div>
        ))}
      </div>
    </section>
       
      

      {/* REGISTRATION */}
      <section className="register-shop" id="register-shop">
        <h2>Register Your Shop</h2>
        <p>Are you a salon owner? Join our network and get featured on Glow & Style.</p>
        <a className="btn" onClick={()=>navigate('/shop')} >Register Now</a>
      </section>

      {/* CONTACT */}
      <section className="contact" id="contact">
        <div className="contact-box">
          <h2>Contact Us</h2>
          <p>📍 2nd Floor, Main Market Road, Your City, India</p>
          <p>📞 +91 98765 43210</p>
          <p>✉️ info@glowandstylesalon.com</p>
          <p>🕒 Mon – Sun: 10:00 AM – 9:00 PM</p>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <p>© 2025 E salons & services. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Home;
