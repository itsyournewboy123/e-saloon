// Profile.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from './api';
import './css/Profile.css';
import Navbar from './Navbar';

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    salonName: '',
    services: [],
    homeService: false
  });

  // Fetch user profile
  const fetchUserProfile = async () => {
    try {
      const response = await api.get('/user/profile');
      if (response.data.success) {
        const userData = response.data.user;
        setUser(userData);
        setFormData({
          name: userData.name || '',
          email: userData.email || '',
          phone: userData.phone || '',
          address: userData.address || '',
          salonName: userData.salonName || '',
          services: userData.services || [],
          homeService: userData.homeService || false
        });
        localStorage.setItem('user', JSON.stringify(userData));
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch user appointments
  const fetchUserAppointments = async () => {
    try {
      const response = await api.get('/user/appointments');
      if (response.data.success) {
        setAppointments(response.data.appointments || []);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  // Fetch salon appointments
  const fetchSalonAppointments = async () => {
    try {
      const response = await api.get('/salon/appointments');
      if (response.data.success) {
        setAppointments(response.data.appointments || []);
      }
    } catch (error) {
      console.error('Error fetching salon appointments:', error);
      if (error.response?.status === 403) {
        alert('Access denied. Please log in as a salon owner.');
      }
    }
  };

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const response = await api.get('/user/notifications');
      if (response.data.success) {
        setNotifications(response.data.notifications || []);
        const unread = response.data.notifications.filter(n => !n.read).length;
        setUnreadCount(unread);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  // Save profile changes
  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      const response = await api.put('/user/profile', formData);
      if (response.data.success) {
        const updatedUser = { ...user, ...response.data.user };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setEditMode(false);
        alert('Profile updated successfully!');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Update appointment status
  const handleUpdateAppointmentStatus = async (appointmentId, newStatus) => {
    try {
      const response = await api.put(`/appointments/${appointmentId}/status`, { status: newStatus });
      if (response.data.success) {
        alert(`Appointment status updated to ${newStatus}!`);
        if (user?.role === 'salon') {
          fetchSalonAppointments();
        } else {
          fetchUserAppointments();
        }
      }
    } catch (error) {
      console.error('Error updating appointment status:', error);
      alert(error.response?.data?.message || 'Failed to update appointment status');
    }
  };

  // Mark notification as read
  const handleMarkNotificationRead = async (notificationId) => {
    try {
      await api.put(`/user/notifications/${notificationId}/read`, {});
      setNotifications(prev => prev.map(n => 
        n._id === notificationId ? { ...n, read: true } : n
      ));
      setUnreadCount(prev => prev - 1);
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Clear all notifications
  const handleClearNotifications = async () => {
    try {
      await api.delete('/user/notifications');
      setNotifications([]);
      setUnreadCount(0);
      alert('All notifications cleared');
    } catch (error) {
      console.error('Error clearing notifications:', error);
      alert('Failed to clear notifications');
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/login');
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format status badge
  const getStatusBadgeClass = (status) => {
    const classes = {
      pending: 'badge-pending',
      confirmed: 'badge-confirmed',
      completed: 'badge-completed',
      cancelled: 'badge-cancelled'
    };
    return classes[status] || 'badge-secondary';
  };

  // Fetch data on mount
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');
    
    if (!storedUser || !token) {
      navigate('/login');
      return;
    }

    setUser(storedUser);
    fetchUserProfile();
    
    if (storedUser.role === 'user') {
      fetchUserAppointments();
    } else if (storedUser.role === 'salon') {
      fetchSalonAppointments();
    }
    
    fetchNotifications();
  }, [navigate]);

  if (loading && !user) {
    return (
      <div className="profile-loading">
        <div className="spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="profile-container">
      <Navbar />
      
      <div className="profile-wrapper">
        {/* SIDEBAR */}
        <aside className="profile-sidebar">
          <div className="sidebar-header">
            <div className="avatar-gold">
              {user.name?.charAt(0) || 'U'}
            </div>
            <div className="user-info">
              <h2>{user.name}</h2>
              <p className="user-email">{user.email}</p>
              <div className={`role-badge ${user.role}`}>
                {user.role === 'salon' ? 'Salon Owner' : 
                 user.role === 'admin' ? 'Administrator' : 'Customer'}
              </div>
            </div>
          </div>

          <nav className="sidebar-nav">
            <button 
              className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <span className="icon">👤</span>
              <span>Profile</span>
            </button>
            
            {user.role === 'user' && (
              <button 
                className={`nav-item ${activeTab === 'appointments' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('appointments');
                  fetchUserAppointments();
                }}
              >
                <span className="icon">📅</span>
                <span>My Appointments</span>
                {appointments.filter(a => a.status === 'pending').length > 0 && (
                  <span className="badge">{appointments.filter(a => a.status === 'pending').length}</span>
                )}
              </button>
            )}
            
            {user.role === 'salon' && (
              <button 
                className={`nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('bookings');
                  fetchSalonAppointments();
                }}
              >
                <span className="icon">📊</span>
                <span>Salon Bookings</span>
                {appointments.filter(a => a.status === 'pending').length > 0 && (
                  <span className="badge">{appointments.filter(a => a.status === 'pending').length}</span>
                )}
              </button>
            )}
            
            <button 
              className={`nav-item ${activeTab === 'notifications' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('notifications');
                fetchNotifications();
              }}
            >
              <span className="icon">🔔</span>
              <span>Notifications</span>
              {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
            </button>
            
            <button 
              className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <span className="icon">⚙️</span>
              <span>Settings</span>
            </button>
          </nav>

          <div className="sidebar-footer">
            <button className="logout-btn" onClick={handleLogout}>
              <span className="icon">🚪</span>
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="profile-main">
          <header className="profile-header">
            <h1>
              {activeTab === 'profile' && 'My Profile'}
              {activeTab === 'appointments' && 'My Appointments'}
              {activeTab === 'bookings' && 'Salon Bookings'}
              {activeTab === 'notifications' && 'Notifications'}
              {activeTab === 'settings' && 'Account Settings'}
            </h1>
            
            {activeTab === 'profile' && !editMode && (
              <button className="btn-edit" onClick={() => setEditMode(true)}>
                <span className="icon">✏️</span>
                Edit Profile
              </button>
            )}
            
            {activeTab === 'notifications' && notifications.length > 0 && (
              <button className="btn-clear" onClick={handleClearNotifications}>
                <span className="icon">🗑️</span>
                Clear All
              </button>
            )}
          </header>

          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="profile-section">
              {editMode ? (
                <div className="edit-form">
                  <h2>Edit Profile Information</h2>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Full Name</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="Enter your full name"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Email Address</label>
                      <input
                        type="email"
                        value={formData.email}
                        disabled
                        placeholder="Email cannot be changed"
                      />
                      <small className="form-help">Email cannot be changed after registration</small>
                    </div>
                    
                    <div className="form-group">
                      <label>Phone Number</label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        placeholder="Enter your phone number"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Address</label>
                      <textarea
                        value={formData.address}
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                        placeholder="Enter your address"
                        rows="3"
                      />
                    </div>
                  </div>
                  
                  {user.role === 'salon' && (
                    <div className="salon-details">
                      <h3>Salon Information</h3>
                      <div className="form-grid">
                        <div className="form-group">
                          <label>Salon Name</label>
                          <input
                            type="text"
                            value={formData.salonName}
                            onChange={(e) => setFormData({...formData, salonName: e.target.value})}
                            placeholder="Enter salon name"
                          />
                        </div>
                        
                        <div className="form-group">
                          <label>Services Offered</label>
                          <input
                            type="text"
                            value={formData.services.join(', ')}
                            onChange={(e) => setFormData({ 
                              ...formData, 
                              services: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                            })}
                            placeholder="Comma separated services (e.g., Haircut, Facial, Manicure)"
                          />
                        </div>
                        
                        <div className="form-group checkbox-group">
                          <label>
                            <input
                              type="checkbox"
                              checked={formData.homeService}
                              onChange={(e) => setFormData({...formData, homeService: e.target.checked})}
                            />
                            <span>Offer Home Service</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="form-actions">
                    <button className="btn-cancel" onClick={() => setEditMode(false)}>
                      Cancel
                    </button>
                    <button className="btn-save" onClick={handleSaveProfile} disabled={loading}>
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="profile-details">
                  <div className="detail-card">
                    <h3>Personal Information</h3>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <span className="label">Name</span>
                        <span className="value">{user.name || 'Not provided'}</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Email</span>
                        <span className="value">{user.email || 'Not provided'}</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Phone</span>
                        <span className="value">{user.phone || 'Not provided'}</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Member Since</span>
                        <span className="value">{new Date(user.createdAt).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}</span>
                      </div>
                    </div>
                  </div>
                  
                  {user.role === 'salon' && (
                    <div className="detail-card">
                      <h3>Salon Information</h3>
                      <div className="detail-grid">
                        <div className="detail-item">
                          <span className="label">Salon Name</span>
                          <span className="value">{user.salonName || 'Not provided'}</span>
                        </div>
                        <div className="detail-item">
                          <span className="label">Address</span>
                          <span className="value">{user.address || 'Not provided'}</span>
                        </div>
                        <div className="detail-item">
                          <span className="label">Services</span>
                          <span className="value">
                            {user.services?.length > 0 
                              ? user.services.join(', ') 
                              : 'No services listed'}
                          </span>
                        </div>
                        <div className="detail-item">
                          <span className="label">Home Service</span>
                          <span className={`value ${user.homeService ? 'status-active' : 'status-inactive'}`}>
                            {user.homeService ? '✅ Available' : '❌ Not Available'}
                          </span>
                        </div>
                        <div className="detail-item">
                          <span className="label">Verification Status</span>
                          <span className={`value ${user.verified ? 'status-active' : 'status-pending'}`}>
                            {user.verified ? '✅ Verified' : '⏳ Pending Verification'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="stats-cards">
                    {user.role === 'user' && user.stats && (
                      <>
                        <div className="stat-card">
                          <div className="stat-icon">💅</div>
                          <div className="stat-content">
                            <span className="stat-label">Total Appointments</span>
                            <span className="stat-value">{user.stats.totalAppointments || 0}</span>
                          </div>
                        </div>
                        <div className="stat-card">
                          <div className="stat-icon">🔜</div>
                          <div className="stat-content">
                            <span className="stat-label">Upcoming</span>
                            <span className="stat-value">{user.stats.upcomingAppointments || 0}</span>
                          </div>
                        </div>
                      </>
                    )}
                    
                    {user.role === 'salon' && user.stats && (
                      <>
                        <div className="stat-card">
                          <div className="stat-icon">💰</div>
                          <div className="stat-content">
                            <span className="stat-label">Total Bookings</span>
                            <span className="stat-value">{user.stats.totalBookings || 0}</span>
                          </div>
                        </div>
                        <div className="stat-card">
                          <div className="stat-icon">📅</div>
                          <div className="stat-content">
                            <span className="stat-label">Today's Appointments</span>
                            <span className="stat-value">{user.stats.todaysAppointments || 0}</span>
                          </div>
                        </div>
                      </>
                    )}
                    
                    <div className="stat-card">
                      <div className="stat-icon">🔔</div>
                      <div className="stat-content">
                        <span className="stat-label">Unread Notifications</span>
                        <span className="stat-value">{unreadCount}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* APPOINTMENTS TAB */}
          {activeTab === 'appointments' && user.role === 'user' && (
            <div className="appointments-section">
              <h2>My Appointments</h2>
              
              {appointments.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">💅</div>
                  <h3>No appointments yet</h3>
                  <p>Book your first appointment to get started</p>
                  <button className="btn-primary" onClick={() => navigate('/salons')}>
                    Browse Salons
                  </button>
                </div>
              ) : (
                <div className="appointments-grid">
                  {appointments.map(appointment => (
                    <div key={appointment._id} className="appointment-card">
                      <div className="appointment-header">
                        <h3>{appointment.salon}</h3>
                        <span className={`status-badge ${getStatusBadgeClass(appointment.status)}`}>
                          {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                        </span>
                      </div>
                      
                      <div className="appointment-body">
                        <div className="appointment-detail">
                          <span className="detail-icon">💇</span>
                          <div>
                            <span className="detail-label">Service</span>
                            <span className="detail-value">{appointment.service}</span>
                          </div>
                        </div>
                        
                        <div className="appointment-detail">
                          <span className="detail-icon">📅</span>
                          <div>
                            <span className="detail-label">Date & Time</span>
                            <span className="detail-value">
                              {formatDate(appointment.date)}
                            </span>
                          </div>
                        </div>
                        
                        <div className="appointment-detail">
                          <span className="detail-icon">🎫</span>
                          <div>
                            <span className="detail-label">Confirmation Code</span>
                            <span className="detail-value">APPT{appointment._id.toString().slice(-6).toUpperCase()}</span>
                          </div>
                        </div>
                        
                        {appointment.notes && (
                          <div className="appointment-detail">
                            <span className="detail-icon">📝</span>
                            <div>
                              <span className="detail-label">Special Requests</span>
                              <span className="detail-value">{appointment.notes}</span>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {appointment.status === 'pending' && (
                        <div className="appointment-actions">
                          <button 
                            className="btn-cancel"
                            onClick={() => handleUpdateAppointmentStatus(appointment._id, 'cancelled')}
                          >
                            Cancel Appointment
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* BOOKINGS TAB */}
          {activeTab === 'bookings' && user.role === 'salon' && (
            <div className="bookings-section">
              <h2>Salon Bookings</h2>
              
              {appointments.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📊</div>
                  <h3>No bookings yet</h3>
                  <p>Your bookings will appear here once customers start booking appointments</p>
                </div>
              ) : (
                <div className="bookings-table-container">
                  <table className="bookings-table">
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Service</th>
                        <th>Date & Time</th>
                        <th>Contact</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map(appointment => (
                        <tr key={appointment._id}>
                          <td>
                            <div className="customer-info">
                              <div className="customer-avatar">
                                {appointment.customerName?.charAt(0) || 'C'}
                              </div>
                              <div>
                                <strong>{appointment.customerName}</strong>
                                {appointment.notes && (
                                  <span className="notes-indicator" title={appointment.notes}>📝</span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td>{appointment.service}</td>
                          <td>
                            <div>{new Date(appointment.date).toLocaleDateString('en-IN')}</div>
                            <div className="time">{appointment.time}</div>
                          </td>
                          <td>
                            <div>{appointment.phone}</div>
                            <div className="email">{appointment.email}</div>
                          </td>
                          <td>
                            <span className={`status-badge ${getStatusBadgeClass(appointment.status)}`}>
                              {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                            </span>
                          </td>
                          <td>
                            <select 
                              value={appointment.status}
                              onChange={(e) => handleUpdateAppointmentStatus(appointment._id, e.target.value)}
                              className="status-select"
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirm</option>
                              <option value="completed">Complete</option>
                              <option value="cancelled">Cancel</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === 'notifications' && (
            <div className="notifications-section">
              <h2>Notifications</h2>
              
              {notifications.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">🔔</div>
                  <h3>No notifications</h3>
                  <p>You're all caught up! Check back later for updates.</p>
                </div>
              ) : (
                <div className="notifications-list">
                  {notifications.map(notification => (
                    <div 
                      key={notification._id}
                      className={`notification-card ${notification.read ? '' : 'unread'}`}
                      onClick={() => !notification.read && handleMarkNotificationRead(notification._id)}
                    >
                      <div className="notification-icon">
                        {notification.type === 'appointment' ? '📅' : 
                         notification.type === 'status_update' ? '🔄' : '💬'}
                      </div>
                      <div className="notification-content">
                        <h4>{notification.title}</h4>
                        <p>{notification.message}</p>
                        <span className="notification-time">
                          {new Date(notification.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      {!notification.read && <div className="unread-indicator"></div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="settings-section">
              <h2>Account Settings</h2>
              
              <div className="settings-card">
                <h3>Change Password</h3>
                <div className="password-form">
                  <div className="form-group">
                    <label>Current Password</label>
                    <input type="password" placeholder="Enter current password" />
                  </div>
                  <div className="form-group">
                    <label>New Password</label>
                    <input type="password" placeholder="Enter new password" />
                  </div>
                  <div className="form-group">
                    <label>Confirm New Password</label>
                    <input type="password" placeholder="Confirm new password" />
                  </div>
                  <button className="btn-save">Update Password</button>
                </div>
              </div>
              
              <div className="settings-card">
                <h3>Notification Preferences</h3>
                <div className="preferences-form">
                  <label className="preference-item">
                    <input type="checkbox" defaultChecked />
                    <span>Email notifications for new appointments</span>
                  </label>
                  <label className="preference-item">
                    <input type="checkbox" defaultChecked />
                    <span>Email notifications for status updates</span>
                  </label>
                  <label className="preference-item">
                    <input type="checkbox" />
                    <span>Promotional offers and updates</span>
                  </label>
                  <button className="btn-save">Save Preferences</button>
                </div>
              </div>
              
              <div className="settings-card danger-zone">
                <h3>Danger Zone</h3>
                <p>Once you delete your account, there is no going back. Please be certain.</p>
                <button className="btn-delete">Delete Account</button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Profile;