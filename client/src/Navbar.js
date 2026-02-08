// src/Navbar.js
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './css/Navbar.css';
import API from './api';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    // Check login status
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsLoggedIn(true);
      } catch (error) {
        console.error('Error parsing user data:', error);
        handleLogout();
      }
    } else {
      setIsLoggedIn(false);
      setUser(null);
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('adminToken');
    setIsLoggedIn(false);
    setUser(null);
    setShowDropdown(false);
    navigate('/home');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <header className="navbar">
      <div
        className="logo"
        onClick={() => navigate('/home')}
        style={{ cursor: 'pointer' }}
      >
        <img
          src="/images/ed.png"
          alt="E-Saloon Logo"
          className="logo-image"
          style={{ height: '50px', marginRight: '10px' }}
        />
    
      </div>
      
      <nav className="main-nav">
        <a 
          className={isActive('/home')} 
          onClick={() => navigate('/home')}
        >
          Home
        </a>
        
        <a 
          className={isActive('/salons')} 
          onClick={() => navigate('/salons')}
        >
          Salons
        </a>
        
        <a 
          className={isActive('/services')} 
          onClick={() => navigate('/services')}
        >
          Services
        </a>
        
        <a 
          className={isActive('/book')} 
          onClick={() => {
            if (!isLoggedIn) {
              alert('Please login to book an appointment');
              navigate('/login', { state: { from: '/book' } });
            } else {
              navigate('/book');
            }
          }}
        >
          Book Now
        </a>
        
        {/* Conditional buttons based on login status */}
        {isLoggedIn ? (
          <div className="user-profile-menu">
            {/* Profile Dropdown - Notification bell removed */}
            <button 
              className="profile-btn"
              onClick={() => setShowDropdown(!showDropdown)}
            >
              <span className="profile-icon">👤</span>
              <span className="profile-name">
                {user?.name?.split(' ')[0] || 'Profile'}
              </span>
              <span className="dropdown-arrow">▼</span>
            </button>
            
            {showDropdown && (
              <div className="dropdown-menu">
                <div className="dropdown-header">
                  <div className="user-avatar-small">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <div className="user-info">
                    <strong>{user?.name}</strong>
                    <small>{user?.email}</small>
                    <div className={`user-role-badge ${user?.role}`}>
                      {user?.role === 'salon' ? 'Salon Owner' : 
                       user?.role === 'admin' ? 'Admin' : 'Customer'}
                    </div>
                  </div>
                </div>
                
                <div className="dropdown-divider"></div>
                
                <a onClick={() => { 
                  navigate('/profile'); 
                  setShowDropdown(false); 
                }}>
                  👤 My Profile
                </a>
                
                {user?.role === 'user' && (
                  <a onClick={() => { 
                    navigate('/book'); 
                    setShowDropdown(false); 
                  }}>
                    📅 Book Appointment
                  </a>
                )}
                
                {user?.role === 'salon' && (
                  <a onClick={() => { 
                    navigate('/profile'); 
                    setShowDropdown(false);
                  }}>
                    💈 Salon Dashboard
                  </a>
                )}
                
                {user?.role === 'admin' && (
                  <a onClick={() => { 
                    navigate('/admin'); 
                    setShowDropdown(false); 
                  }}>
                    🛠️ Admin Panel
                  </a>
                )}
                
                <div className="dropdown-divider"></div>
                
                <a onClick={handleLogout} className="logout-link">
                  🚪 Logout
                </a>
              </div>
            )}
          </div>
        ) : (
          <>
            <a 
              className="login-btn" 
              onClick={() => navigate('/login')}
            >
              Login
            </a>
           
          </>
        )}
      </nav>
    </header>
  );
}

export default Navbar;