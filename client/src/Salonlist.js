// src/SalonList.js
import React, { useState, useEffect } from 'react';
import './css/Salons.css';
import { useNavigate } from 'react-router-dom';
import { getAllShops } from './api';
import Navbar from './Navbar';

function SalonList() {
  const navigate = useNavigate();
  const [salons, setSalons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statistics, setStatistics] = useState({
    total: 0,
    totalVerified: 0,
    cities: [],
    averageRating: { average: 0, totalRatings: 0 }
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 1
  });

  useEffect(() => {
    console.log('SalonList component mounted');
    fetchAllShops();
  }, []);

  const fetchAllShops = async (page = 1) => {
    try {
      console.log('Fetching shops, page:', page);
      setLoading(true);
      setError('');
      
      // Construct query parameters
      const params = {
        page: page.toString(),
        limit: pagination.limit.toString(),
        sort: 'createdAt',
        order: 'desc'
      };
      
      console.log('API params:', params);
      
      // Call the API
      const response = await getAllShops(params);
      
      console.log('API response received:', response);
      
      if (response && response.success) {
        console.log('Success! Salons found:', response.salons?.length || 0);
        setSalons(response.salons || []);
        setStatistics(response.statistics || {
          total: 0,
          totalVerified: 0,
          cities: [],
          averageRating: { average: 0, totalRatings: 0 }
        });
        setPagination(response.pagination || {
          page,
          limit: pagination.limit,
          total: 0,
          pages: 1
        });
      } else {
        const errorMsg = response?.message || 'Failed to load salons';
        console.error('API error:', errorMsg);
        setError(errorMsg);
        setSalons([]);
      }
    } catch (error) {
      console.error('Error in fetchAllShops:', error);
      console.error('Error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
      
      let errorMessage = 'Failed to load salons. Please try again.';
      
      if (error.message.includes('Network Error') || error.message.includes('Failed to fetch')) {
        errorMessage = 'Network error. Please check your internet connection.';
      } else if (error.message.includes('401')) {
        errorMessage = 'Authentication error. Please login again.';
      } else if (error.message.includes('404')) {
        errorMessage = 'API endpoint not found. Please contact support.';
      } else if (error.message.includes('500')) {
        errorMessage = 'Server error. Please try again later.';
      }
      
      setError(errorMessage);
      setSalons([]);
    } finally {
      setLoading(false);
      console.log('Loading complete');
    }
  };

  // ... rest of the component remains the same ...

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Registered today';
    if (diffDays === 1) return 'Registered yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `Registered on ${date.toLocaleDateString('en-IN', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    })}`;
  };

  const isNewShop = (createdAt) => {
    if (!createdAt) return false;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return new Date(createdAt) > thirtyDaysAgo;
  };

  const handlePageChange = (newPage) => {
    console.log('Changing page to:', newPage);
    if (newPage >= 1 && newPage <= pagination.pages) {
      fetchAllShops(newPage);
    }
  };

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

  // Debug: Check if we should show loading or content
  console.log('Component render state:', { loading, salonsLength: salons.length, error });

  if (loading && salons.length === 0) {
    return (
      <div>
        <Navbar />
        <div className="page-title">
          <h1>Discover Salons</h1>
          <p>Loading salons from our database...</p>
        </div>
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Fetching salon data...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />

      {/* PAGE HEADER */}
      <div className="page-title">
        <h1>Discover Salons</h1>
        <p>Browse through our collection of {statistics.total} salons</p>
      </div>

    

      {/* ERROR MESSAGE */}
      {error && (
        <div className="error-message">
          <div style={{ marginBottom: '10px' }}>
            <strong>Error:</strong> {error}
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button onClick={() => fetchAllShops()} className="retry-btn">
              Retry
            </button>
            <button 
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="retry-btn"
              style={{ backgroundColor: '#ff6b6b' }}
            >
              Clear Cache & Retry
            </button>
          </div>
        </div>
      )}

      {/* SALON GRID */}
      <section className="salon-list">
        {salons.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏪</div>
            <h3>No salons found</h3>
            <p>Try checking back later for new salon registrations</p>
            {!error && (
              <button 
                onClick={() => fetchAllShops()} 
                className="retry-btn"
                style={{ marginTop: '20px' }}
              >
                Refresh List
              </button>
            )}
          </div>
        ) : (
          <>
            
            
            <div className="salon-grid">
              {salons.map((salon, index) => (
                <div className="salon-card" key={salon._id || index}>
                  <div className="salon-image">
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
                    {isNewShop(salon.createdAt) && (
                      <span className="new-badge">🆕 New</span>
                    )}
                    {salon.verified && (
                      <span className="verified-badge">✅ Verified</span>
                    )}
                  </div>
                  
                  <div className="salon-content">
                    <div className="salon-header">
                      <h3>{salon.name || 'Unnamed Salon'}</h3>
                      <div className="salon-rating">
                        <div className="stars">
                          {renderRatingStars(salon.rating || 0)}
                        </div>
                        <span className="rating-text">
                          {(salon.rating || 0).toFixed(1)} ({salon.reviewCount || 0} reviews)
                        </span>
                      </div>
                    </div>
                    
                    <div className="salon-location">
                      <span className="location-icon">📍</span>
                      <span>{salon.city || 'City not specified'}, {salon.location || 'Location not specified'}</span>
                    </div>
                    
                    <div className="salon-services">
                      <strong>Services:</strong>
                      <div className="services-list">
                        {salon.services && salon.services.length > 0 ? (
                          <>
                            {salon.services.slice(0, 3).map((service, index) => (
                              <span key={index} className="service-item">
                                {service.name || 'Service'} - ₹{service.price || '0'}
                              </span>
                            ))}
                            {salon.services.length > 3 && (
                              <span className="more-services">
                                +{salon.services.length - 3} more
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="service-item">No services listed</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="salon-features">
                      {salon.homeService && (
                        <span className="feature-badge">🏠 Home Service Available</span>
                      )}
                      {salon.timing && (
                        <span className="feature-badge">🕒 {salon.timing}</span>
                      )}
                    </div>
                    
                    <div className="salon-footer">
                      <div className="salon-meta">
                        <span className="registration-date">
                          {formatDate(salon.createdAt)}
                        </span>
                        {salon.ownerId?.verified && (
                          <span className="owner-verified">
                            👑 Verified Owner
                          </span>
                        )}
                      </div>
                      
                      <div className="salon-actions">
                        <button 
                          className="btn view-details"
                          onClick={() => {
                            if (salon._id) {
                              navigate(`/detail/${salon._id}`);
                            } else {
                              alert('This salon cannot be viewed at the moment.');
                            }
                          }}
                        >
                          View Details
                        </button>
                        <button 
                          className="btn book-now"
                          onClick={() => {
                            const token = localStorage.getItem('token');
                            if (!salon._id) {
                              alert('This salon cannot be booked at the moment.');
                              return;
                            }
                            
                            if (token) {
                              navigate('/book', { 
                                state: { 
                                  salonId: salon._id,
                                  salonName: salon.name,
                                  salonCity: salon.city
                                } 
                              });
                            } else {
                              alert('Please login to book an appointment');
                              navigate('/login', { 
                                state: { 
                                  from: '/book',
                                  salonId: salon._id 
                                } 
                              });
                            }
                          }}
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* PAGINATION */}
            {pagination.pages > 1 && (
              <div className="pagination">
                <button 
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="page-btn prev"
                >
                  ← Previous
                </button>
                
                <div className="page-numbers">
                  {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                    let pageNum;
                    if (pagination.pages <= 5) {
                      pageNum = i + 1;
                    } else if (pagination.page <= 3) {
                      pageNum = i + 1;
                    } else if (pagination.page >= pagination.pages - 2) {
                      pageNum = pagination.pages - 4 + i;
                    } else {
                      pageNum = pagination.page - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`page-btn ${pagination.page === pageNum ? 'active' : ''}`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                <button 
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.pages}
                  className="page-btn next"
                >
                  Next →
                </button>
                
                <div className="page-info">
                  Page {pagination.page} of {pagination.pages} • {pagination.total} total
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* REGISTER YOUR SHOP CTA */}
      <section className="register-shop-cta">
        <div className="cta-content">
          <h2>Want to list your salon here?</h2>
          <p>Join {statistics.total} other salons in our network</p>
          <div className="benefits-grid">
            <div className="benefit-card">
              <div className="benefit-icon">👥</div>
              <h4>Reach More Customers</h4>
              <p>Get discovered by thousands of users</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">📱</div>
              <h4>Easy Booking</h4>
              <p>Accept online appointments 24/7</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">⭐</div>
              <h4>Build Reputation</h4>
              <p>Collect reviews and ratings</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">📊</div>
              <h4>Analytics Dashboard</h4>
              <p>Track your business performance</p>
            </div>
          </div>
          <button 
            className="register-btn"
            onClick={() => navigate('/shop')}
          >
            Register Your Salon Now
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="footer-content">
          <p>© 2025 E-Salon. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default SalonList;