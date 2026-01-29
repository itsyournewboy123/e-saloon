import React from 'react';
import './css/Home.css';
import { useNavigate} from 'react-router-dom';

function Home() {

  const navigate = useNavigate();

  return (
    <div>
      {/* NAV BAR */}
      <header className="navbar">
        <div className="logo">Glow & Style</div>
        <nav>
          <a onClick={() => navigate('/')}>Home</a>
          <a onClick={() => navigate('/about')}>About</a>
          <a onClick={() => navigate('/services')}>Services</a>
          <a onClick={() => navigate('/salons') } >Salon List</a>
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
        <div className="services-grid">
          <div className="service-card">
            <h3>Hair Styling</h3>
            <p>Haircuts, coloring, smoothing, straightening & styling.</p>
          </div>
          <div className="service-card">
            <h3>Skin Care</h3>
            <p>Facials, clean-ups, detan treatments & skincare solutions.</p>
          </div>
          <div className="service-card">
            <h3>Makeup</h3>
            <p>Party makeup, bridal makeup & professional looks.</p>
          </div>
          <div className="service-card">
            <h3>Spa & Relaxation</h3>
            <p>Hair spa, head massage, manicure & pedicure.</p>
          </div>
          
        </div>
      </section>

      {/* GALLERY */}
      <section className="gallery" id="gallery">
        <h2>Our Gallery</h2>
        <p className="gallery-subtitle">
          A glimpse of our salon work, styles, and happy moments
        </p>
        <div className="gallery-grid">
          <div className="gallery-item">
            <img src="/images/1.jpeg" alt="Hair Styling" />
            
          </div>
          <div className="gallery-item">
            <img src="/images/2.jpeg" alt="Makeup" />
           
          </div>
          <div className="gallery-item">
            <img src="/images/4.jpeg" alt="Facial Treatment" />
           
          </div>
          <div className="gallery-item">
            <img src="/images/6.jpeg" alt="Salon Interior" />
            
          </div>
          <div className="gallery-item">
            <img src="/images/7.jpeg" alt="Hair Spa" />
            
          </div>
          <div className="gallery-item">
            <img src="/images/8.jpeg" alt="Bridal Makeup" />
           
          </div>
          <div className="gallery-item">
            <img src="/images/9.jpeg" alt="Salon Interior" />
            
          </div>
          <div className="gallery-item">
            <img src="/images/10.jpeg" alt="Salon Interior" />
            
          </div>
          <div className="gallery-item">
            <img src="/images/g1.jpg" alt="Salon Interior" />
            
          </div>
           <div className="gallery-item">
            <img src="https://plus.unsplash.com/premium_photo-1669675936121-6d3d42244ab5?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8c2Fsb258ZW58MHx8MHx8fDA%3D" alt="Salon Interior" />
            
          </div>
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
