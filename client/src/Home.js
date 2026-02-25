
// Home.js
import React, { useState, useEffect } from 'react';
import './css/Home.css';
import galleryData from './data/gallaryData';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';

// Service images - REAL SALON IMAGES (Pexels se li gayi)
const serviceImages = {
  men: {
    // Haircut & Styling - barber haircut kar raha hai
    haircut: 'https://images.pexels.com/photos/1570807/pexels-photo-1570807.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    
     // Beard Grooming - REAL beard trim/image
    beard: 'https://images.pexels.com/photos/3998422/pexels-photo-3998422.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    
    // Hair Color - REAL hair coloring process
    haircolor:'https://media.istockphoto.com/id/1290326745/photo/hairdresser-dyeing-hair-of-young-man-in-salon.jpg?s=612x612&w=0&k=20&c=2v7vXe1YHnZ9fQjZ8kXkXkXkXkXkXkXkXkXkXkXkXkXk=',
    // Facial - REAL men facial
    facial: 'https://images.pexels.com/photos/6629882/pexels-photo-6629882.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
  },
  women: {
    // Women Haircut - ladies ka haircut
    haircut: 'https://images.pexels.com/photos/3993445/pexels-photo-3993445.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    
    // Hair Treatments - hair treatment/spa
    hairtreatments: 'https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    
    // Women Facial - ladies facial
    facial: 'https://images.pexels.com/photos/5069485/pexels-photo-5069485.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    
    // Makeup - makeup karte hue
    makeup: 'https://images.pexels.com/photos/2889668/pexels-photo-2889668.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
  }
};

function Home() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is logged in
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsLoggedIn(true);
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('user');
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUser(null);
    navigate('/home');
  };

  // Men's services data
  const menServices = [
    { 
      id: 1, 
      title: 'Haircut & Styling', 
      description: 'Trendy haircuts & professional styling', 
      image: serviceImages.men.haircut
    },
    { 
      id: 2, 
      title: 'Beard Grooming', 
      description: 'Beard trimming, shaping & spa', 
      image: serviceImages.men.beard
    },
    { 
      id: 3, 
      title: 'Hair Color', 
      description: 'Global color, highlights & grey coverage', 
      image: serviceImages.men.haircolor
    },
    { 
      id: 4, 
      title: 'Facial', 
      description: 'Skin rejuvenation & cleansing', 
      image: serviceImages.men.facial
    }
  ];

  // Women's services data
  const womenServices = [
    { 
      id: 5, 
      title: 'Haircut & Styling', 
      description: 'Layer cuts, blow-dry & hair styling', 
      image: serviceImages.women.haircut
    },
    { 
      id: 6, 
      title: 'Hair Treatments', 
      description: 'Smoothening, keratin & spa', 
      image: serviceImages.women.hairtreatments
    },
    { 
      id: 7, 
      title: 'Facial & Cleanup', 
      description: 'Glow facials & skin treatments', 
      image: serviceImages.women.facial
    },
    { 
      id: 8, 
      title: 'Makeup', 
      description: 'Party, bridal & engagement makeup', 
      image: serviceImages.women.makeup
    }
  ];

  return (
    <div className="home-container">
      <Navbar />
      
      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <div className="hero-text">
            <h1>Premium Unisex Salon Experience</h1>
            <p className="hero-subtitle">Professional Hair • Skin • Beauty • Relaxation Services</p>
            <div className="hero-buttons">
              <button 
                className="btn-primary" 
                onClick={() => navigate('/salons')}
              >
                {isLoggedIn ? 'Book Your Appointment' : 'Explore Salons'}
              </button>
              <button 
                className="btn-secondary"
                onClick={() => navigate('/services')}
              >
                View All Services
              </button>
            </div>
          </div>
         
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="about" id="about">
        <div className="about-container">
          <div className="about-image">
  <img 
    src="/images/2.jpeg" 
    alt="E-Salon Professional Services" 
    className="about-img"
    onError={(e) => {
      e.target.onerror = null;
      e.target.src = "https://via.placeholder.com/400x400/1a1a1a/c9a24d?text=E-Salon";
    }}
  />
</div>
          <div className="about-text">
            <h2>About E-Salon</h2>
            <p className="about-description">
              E-Salons & Services is a modern unisex salon network offering professional
              grooming and beauty services for men and women. With experienced
              stylists, premium products, and a relaxing environment, we focus
              on enhancing your confidence and personal style.
            </p>
            <p className="about-mission">
              Our mission is to deliver high-quality salon services that make
              every client feel refreshed, confident, and satisfied. We connect
              you with the best salons in your area for a seamless booking experience.
            </p>
            <div className="about-features">
              <div className="feature-item">
                <span className="feature-icon">✂️</span>
                <span>Expert Stylists</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🧴</span>
                <span>Premium Products</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">⭐</span>
                <span>Verified Salons</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="services" id="services">
        <div className="section-header">
          <h2>Our Premium Services</h2>
          <p>Discover our wide range of professional beauty and grooming services</p>
        </div>
        
        {/* MEN SERVICES */}
        <section className="services-section">
          <div className="section-title">
            <h3>Men's Services</h3>
            <div className="title-decoration"></div>
          </div>
          <div className="services-grid">
            {menServices.map((service) => (
              <div className="service-card" key={service.id}>
                <div 
                  className="service-image" 
                  style={{ 
                    backgroundImage: `url(${service.image})`
                    // background: service.gradient  <- REMOVED - ab sirf image dikhegi
                  }}
                >
                  <div className="service-badge">Popular</div>
                </div>
                <div className="service-content">
                  <h4>{service.title}</h4>
                  <p>{service.description}</p>
                  <button 
                    className="service-btn"
                    onClick={() => navigate('/salons')}
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* WOMEN SERVICES */}
        <section className="services-section dark">
          <div className="section-title">
            <h3>Women's Services</h3>
            <div className="title-decoration"></div>
          </div>
          <div className="services-grid">
            {womenServices.map((service) => (
              <div className="service-card" key={service.id}>
                <div 
                  className="service-image" 
                  style={{ 
                    backgroundImage: `url(${service.image})`
                    // background: service.gradient  <- REMOVED - ab sirf image dikhegi
                  }}
                >
                  <div className="service-badge">Best Seller</div>
                </div>
                <div className="service-content">
                  <h4>{service.title}</h4>
                  <p>{service.description}</p>
                  <button 
                    className="service-btn"
                    onClick={() => navigate('/salons')}
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* EXPLORE ALL SERVICES BUTTON */}
        <div className="explore-section">
          <button 
            className="explore-btn"
            onClick={() => navigate('/salons')}
          >
            <span>✨</span>
            Explore All Services & Salons
            <span>✨</span>
          </button>
          <p className="explore-subtitle">Browse 50+ salons with 100+ services available near you</p>
        </div>
      </section>

      {/* SEARCH SECTION */}
      <section className="search-section" id="search">
        <div className="search-container">
          <h2>Find Your Perfect Salon</h2>
          <p>Search for services, salons, or locations near you</p>
          <button 
            className="search-btn" 
            onClick={() => navigate('/salons')}
          >
            {isLoggedIn ? `Browse Salons, ${user?.name?.split(' ')[0] || 'User'}` : 'Browse All Salons'}
          </button>
        </div>
      </section>

      {/* GALLERY SECTION */}
      <section className="gallery" id="gallery">
        <div className="section-header">
          <h2>Our Gallery</h2>
          <p className="gallery-subtitle">
            A glimpse of our salon work, styles, and happy moments
          </p>
        </div>
        <div className="gallery-grid">
          {galleryData.map((item) => (
            <div className="gallery-item" key={item.id}>
              <img 
                src={item.src} 
                alt={item.alt} 
                loading="lazy"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML = `<div class="gallery-placeholder">${item.alt}</div>`;
                }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* REGISTRATION SECTION */}
      <section className="register-shop" id="register-shop">
        <div className="register-container">
          <div className="register-content">
            <h2>
              {isLoggedIn && user?.role === 'user' 
                ? 'Become a Salon Partner' 
                : 'Register Your Salon'}
            </h2>
            <p>
              {isLoggedIn && user?.role === 'user'
                ? 'Are you a salon owner? Register your business with us and reach more customers.'
                : 'Join our network of premium salons and grow your business with E-Salon.'}
            </p>
            <button 
              className="register-btn" 
              onClick={() => navigate('/shop')}
            >
              {isLoggedIn && user?.role === 'user' ? 'Register Your Salon' : 'Join Now'}
            </button>
          </div>
         <div className="register-image">
  <img 
    src="/images/salon-partner.jpg" 
    alt="Join E-Salon Network" 
    className="partner-img"
    onError={(e) => {
      e.target.onerror = null;
      e.target.src = "https://plus.unsplash.com/premium_photo-1661380558859-40df8dd91dfd?w=1000&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8c2Fsb258ZW58MHx8MHx8fDA%3D";
    }}
  />
</div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section className="contact" id="contact">
        <div className="contact-container">
          <h2>Contact Us</h2>
          <div className="contact-grid">
            <div className="contact-item">
              <span className="contact-icon">📍</span>
              <div>
                <h4>Address</h4>
                <p>2nd Floor, Main Market Road, Your City, India</p>
              </div>
            </div>
            <div className="contact-item">
              <span className="contact-icon">📞</span>
              <div>
                <h4>Phone</h4>
                <p>+91 98765 43210</p>
              </div>
            </div>
            <div className="contact-item">
              <span className="contact-icon">✉️</span>
              <div>
                <h4>Email</h4>
                <p>info@e-salon.com</p>
              </div>
            </div>
            <div className="contact-item">
              <span className="contact-icon">🕒</span>
              <div>
                <h4>Hours</h4>
                <p>Mon – Sun: 10:00 AM – 9:00 PM</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="footer-content">
          <div className="footer-logo">
            <img src="/images/ed.png" alt="E-Salon Logo" />
            
          </div>
          <div className="footer-links">
            <a href="#about">About</a>
            <a href="#services">Services</a>
            <a href="#gallery">Gallery</a>
            <a href="#contact">Contact</a>
          </div>
          <div className="footer-social">
            <a href="#" aria-label="Facebook">📱</a>
            <a href="#" aria-label="Instagram">📸</a>
            <a href="#" aria-label="Twitter">🐦</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2025 E-Salons & Services. All rights reserved.</p>
          {isLoggedIn && (
            <p className="welcome-message">
              Welcome back, {user?.name}! Ready for your next appointment?
            </p>
          )}
        </div>
      </footer>
    </div>
  );
}

export default Home;
