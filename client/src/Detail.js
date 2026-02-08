// Detail.js
import React, { useState, useEffect } from 'react';
import './css/Detail.css';
import { useNavigate, useParams } from 'react-router-dom';
import { getShopDetails } from './api';
import Navbar from './Navbar';

function Detail() {
  const navigate = useNavigate();
  const { id } = useParams(); // Get the salon ID from URL
  
  const [salon, setSalon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [similarSalons, setSimilarSalons] = useState([]);

  useEffect(() => {
    console.log('Detail page mounted, fetching salon with ID:', id);
    if (id) {
      fetchSalonDetails(id);
    }
  }, [id]);

  const fetchSalonDetails = async (salonId) => {
    try {
      setLoading(true);
      setError('');
      
      console.log('Fetching salon details for ID:', salonId);
      const response = await getShopDetails(salonId);
      
      console.log('API response:', response);
      
      if (response && response.success) {
        setSalon(response.salon);
        setSimilarSalons(response.similarSalons || []);
        console.log('Salon data:', response.salon);
      } else {
        setError(response?.message || 'Failed to load salon details');
      }
    } catch (error) {
      console.error('Error fetching salon details:', error);
      setError('Failed to load salon details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle case where salon is not found
  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="detail-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading salon details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !salon) {
    return (
      <div>
        <Navbar />
        <div className="detail-container">
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <h2>Salon Not Found</h2>
            <p>{error || 'The salon you are looking for does not exist.'}</p>
            <button onClick={() => navigate('/salons')} className="back-btn">
              ← Back to Salons
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Format services for display
  const renderServices = () => {
    if (!salon.services || salon.services.length === 0) {
      return <p>No services available</p>;
    }
    
    return (
      <div className="services-grid">
        {salon.services.map((service, index) => (
          <div key={index} className="service-card">
            <h4>{service.name || 'Service'}</h4>
            <div className="service-details">
              <span className="service-price">
                💰 {service.price || 'Contact for price'}
              </span>
              <span className="service-duration">
                ⏱️ {service.duration || 'Duration varies'}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Render rating stars
  const renderRatingStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<span key={i} className="star filled">★</span>);
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(<span key={i} className="star half">★</span>);
      } else {
        stars.push(<span key={i} className="star">★</span>);
      }
    }
    
    return stars;
  };

  // Format phone number for click-to-call
  const formatPhone = (phone) => {
    return phone ? phone.replace(/\s+/g, '') : '';
  };

  return (
    <div>
      <Navbar />
      
      <div className="detail-container">
        {/* SALON HEADER */}
        <section className="salon-header">
          <div className="salon-header-content">
            <h1>{salon.name || 'Unnamed Salon'}</h1>
            
            <div className="salon-meta">
              <div className="salon-rating">
                <div className="stars">
                  {renderRatingStars(salon.rating || 0)}
                </div>
                <span className="rating-text">
                  {(salon.rating || 0).toFixed(1)} ⭐ ({salon.reviewCount || 0} reviews)
                </span>
              </div>
              
              <div className="salon-location">
                <span className="location-icon">📍</span>
                <span>
                  {salon.city || 'City not specified'}, {salon.location || 'Location not specified'}
                </span>
              </div>
              
              {salon.verified && (
                <span className="verified-badge">✅ Verified</span>
              )}
            </div>
            
            {salon.timing && (
              <div className="salon-timing">
                <span>🕒</span>
                <span>{salon.timing}</span>
              </div>
            )}
          </div>
          
          <div className="salon-header-image">
            {salon.image ? (
              <img 
                src={salon.image} 
                alt={salon.name} 
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML = `
                    <div class="image-placeholder">
                      ${salon.name?.charAt(0) || 'S'}
                    </div>
                  `;
                }}
              />
            ) : (
              <div className="image-placeholder">
                {salon.name?.charAt(0) || 'S'}
              </div>
            )}
          </div>
        </section>

        {/* SALON DETAILS */}
        <section className="salon-details">
          {/* LEFT COLUMN */}
          <div className="details-left">
            <div className="detail-section">
              <h2>About {salon.name}</h2>
              <p className="salon-description">
                {salon.description || 'No description available.'}
              </p>
            </div>

            <div className="detail-section">
              <h2>Services & Pricing</h2>
              {renderServices()}
            </div>

            {salon.ownerId && (
              <div className="detail-section">
                <h2>Owner Information</h2>
                <div className="owner-info">
                  <p><strong>Name:</strong> {salon.ownerId.name || 'Not available'}</p>
                  <p><strong>Email:</strong> {salon.ownerId.email || 'Not available'}</p>
                  <p><strong>Member since:</strong> {new Date(salon.ownerId.createdAt).toLocaleDateString()}</p>
                  {salon.ownerId.verified && (
                    <p className="owner-verified">👑 Verified Owner</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN */}
          <div className="details-right">
            <div className="info-box">
              <h3>📍 Salon Information</h3>
              <div className="info-item">
                <span className="info-label">Address:</span>
                <p>{salon.address || 'Address not provided'}</p>
              </div>
              
              <div className="info-item">
                <span className="info-label">Phone:</span>
                <a href={`tel:${formatPhone(salon.phone)}`} className="contact-link">
                  📞 {salon.phone || 'Not available'}
                </a>
              </div>
              
              <div className="info-item">
                <span className="info-label">Email:</span>
                <a href={`mailto:${salon.email}`} className="contact-link">
                  ✉️ {salon.email || 'Not available'}
                </a>
              </div>
            </div>

            <div className="info-box">
              <h3>🏠 Home Service</h3>
              <p className={salon.homeService ? "home-yes" : "home-no"}>
                {salon.homeService ? '✅ Available' : '❌ Not Available'}
              </p>
            </div>

            <div className="info-box">
              <h3>⭐ Ratings & Reviews</h3>
              <div className="rating-summary">
                <div className="rating-score">
                  <span className="score">{(salon.rating || 0).toFixed(1)}</span>
                  <div className="stars-large">
                    {renderRatingStars(salon.rating || 0)}
                  </div>
                </div>
                <p>{salon.reviewCount || 0} total reviews</p>
              </div>
            </div>

            <div className="action-buttons">
              <button 
                onClick={() => navigate('/book', { 
                  state: { 
                    salonId: salon._id,
                    salonName: salon.name,
                    salonCity: salon.city
                  } 
                })} 
                className="btn book-btn primary"
              >
                📅 Book Appointment
              </button>
              
              <button 
                onClick={() => navigate('/salons')} 
                className="btn back-btn secondary"
              >
                ← Back to Salons
              </button>
            </div>
          </div>
        </section>

        {/* SIMILAR SALONS */}
        {similarSalons.length > 0 && (
          <section className="similar-salons">
            <h2>Similar Salons in {salon.city}</h2>
            <div className="similar-grid">
              {similarSalons.map((similar, index) => (
                <div key={index} className="similar-card" onClick={() => navigate(`/detail/${similar._id}`)}>
                  <div className="similar-image">
                    {similar.image ? (
                      <img src={similar.image} alt={similar.name} />
                    ) : (
                      <div className="image-placeholder">
                        {similar.name?.charAt(0) || 'S'}
                      </div>
                    )}
                  </div>
                  <div className="similar-content">
                    <h3>{similar.name}</h3>
                    <div className="similar-rating">
                      <div className="stars">
                        {renderRatingStars(similar.rating || 0)}
                      </div>
                      <span>{(similar.rating || 0).toFixed(1)} ({similar.reviewCount || 0})</span>
                    </div>
                    <div className="similar-services">
                      {similar.services && similar.services.slice(0, 2).map((service, i) => (
                        <span key={i} className="service-tag">{service.name}</span>
                      ))}
                    </div>
                    <button className="view-btn">View Details</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CONTACT SECTION */}
        <section className="contact-section">
          <h2>📞 Need Help?</h2>
          <div className="contact-info">
            <p>📞 +91 98765 43210</p>
            <p>✉️ support@e-salon.com</p>
            <p>🕒 Available: 9:00 AM - 8:00 PM</p>
          </div>
        </section>
      </div>

      {/* FOOTER */}
      <footer>
        <div className="footer-content">
          <p>© 2025 E-Salon. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Detail;