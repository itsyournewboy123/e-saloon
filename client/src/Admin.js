// src/Admin.js
import React, { useState, useEffect } from 'react';
import './css/Admin.css';
import { useNavigate } from 'react-router-dom';
import { 
  getDashboardStats, 
  getAllUsers, 
  getAllSalons, 
  getAllAppointments,
  verifySalon,
  updateAppointmentStatus,
  deleteUser
} from './api';

function Admin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [salons, setSalons] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Check if admin is logged in
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      navigate('/admin-login');
      return;
    }
    
    // Fetch dashboard stats when component mounts
    if (activeTab === 'dashboard') {
      fetchDashboardStats();
    }
  }, [navigate, activeTab]);

  const fetchDashboardStats = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getDashboardStats();
      if (response.success) {
        setStats(response);
      } else {
        setError(response.message || 'Failed to fetch dashboard stats');
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      setError('Failed to fetch dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getAllUsers(1, 100); // Fetch all users
      if (response.success) {
        setUsers(response.users || []);
      } else {
        setError(response.message || 'Failed to fetch users');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const fetchSalons = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getAllSalons(1, 100); // Fetch all salons
      if (response.success) {
        setSalons(response.salons || []);
      } else {
        setError(response.message || 'Failed to fetch salons');
      }
    } catch (error) {
      console.error('Error fetching salons:', error);
      setError('Failed to fetch salons');
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getAllAppointments(1, 100); // Fetch all appointments
      if (response.success) {
        setAppointments(response.appointments || []);
      } else {
        setError(response.message || 'Failed to fetch appointments');
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setError('Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin-login');
  };

  const handleVerifySalon = async (salonId, currentStatus) => {
    if (!window.confirm(`Are you sure you want to ${currentStatus ? 'unverify' : 'verify'} this salon?`)) {
      return;
    }
    
    try {
      const response = await verifySalon(salonId, !currentStatus);
      if (response.success) {
        alert(`Salon ${currentStatus ? 'unverified' : 'verified'} successfully!`);
        fetchSalons(); // Refresh the list
      } else {
        alert(response.message || 'Failed to update salon status');
      }
    } catch (error) {
      console.error('Error updating salon status:', error);
      alert('Failed to update salon status');
    }
  };

  const handleUpdateAppointment = async (appointmentId, newStatus) => {
    try {
      const response = await updateAppointmentStatus(appointmentId, newStatus);
      if (response.success) {
        alert(`Appointment status updated to ${newStatus}!`);
        fetchAppointments(); // Refresh the list
      } else {
        alert(response.message || 'Failed to update appointment status');
      }
    } catch (error) {
      console.error('Error updating appointment status:', error);
      alert('Failed to update appointment status');
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user: ${userName}? This action cannot be undone.`)) {
      return;
    }
    
    try {
      const response = await deleteUser(userId);
      if (response.success) {
        alert('User deleted successfully!');
        fetchUsers(); // Refresh the list
      } else {
        alert(response.message || 'Failed to delete user');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user');
    }
  };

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

  const formatStatusBadge = (status) => {
    const statusColors = {
      pending: 'warning',
      confirmed: 'success',
      completed: 'info',
      cancelled: 'danger'
    };
    return statusColors[status] || 'secondary';
  };

  // Handle tab changes and fetch data
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'users') {
      fetchUsers();
    } else if (tab === 'salons') {
      fetchSalons();
    } else if (tab === 'appointments') {
      fetchAppointments();
    }
  };

  return (
    <div className="admin-container">
      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <img
            src="/images/ed.png"
            alt="E-Saloon Logo"
            style={{ height: '40px', marginRight: '10px' }}
          />
          <span>E-Salon Admin</span>
        </div>
        
        <nav className="admin-nav">
          <button 
            className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => handleTabChange('dashboard')}
          >
            📊 Dashboard
          </button>
          <button 
            className={`nav-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => handleTabChange('users')}
          >
            👥 Users
          </button>
          <button 
            className={`nav-btn ${activeTab === 'salons' ? 'active' : ''}`}
            onClick={() => handleTabChange('salons')}
          >
            💈 Salons
          </button>
          <button 
            className={`nav-btn ${activeTab === 'appointments' ? 'active' : ''}`}
            onClick={() => handleTabChange('appointments')}
          >
            📅 Appointments
          </button>
        </nav>
        
        <div className="admin-profile">
          <div className="admin-avatar">A</div>
          <div className="admin-info">
            <h4>Administrator</h4>
            <p>Super Admin</p>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">
        <header className="admin-header">
          <h1>
            {activeTab === 'dashboard' && 'Dashboard'}
            {activeTab === 'users' && 'User Management'}
            {activeTab === 'salons' && 'Salon Management'}
            {activeTab === 'appointments' && 'Appointment Management'}
          </h1>
        
          <div className="header-actions">
            <button className="refresh-btn" onClick={() => window.location.reload()}>
              🔄 Refresh
            </button>
          </div>
        </header>

        {/* LOADING STATE */}
        {loading && (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading...</p>
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <p>{error}</p>
            <button onClick={() => window.location.reload()} className="retry-btn">
              Retry
            </button>
          </div>
        )}

        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && stats && (
          <div className="dashboard-content">
            {/* STATS CARDS */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-info">
                  <h3>{stats.stats.totalUsers}</h3>
                  <p>Total Users</p>
                </div>
                <div className="stat-trend positive">
                  +{stats.stats.userGrowth}%
                </div>
              </div>
            
              <div className="stat-card">
                <div className="stat-icon">💈</div>
                <div className="stat-info">
                  <h3>{stats.stats.totalSalons}</h3>
                  <p>Salons</p>
                </div>
              </div>
            
              <div className="stat-card">
                <div className="stat-icon">📅</div>
                <div className="stat-info">
                  <h3>{stats.stats.totalAppointments}</h3>
                  <p>Appointments</p>
                </div>
              </div>
            
              <div className="stat-card">
                <div className="stat-icon">💰</div>
                <div className="stat-info">
                  <h3>₹{stats.stats.estimatedRevenue.toLocaleString()}</h3>
                  <p>Revenue</p>
                </div>
              </div>
            </div>

            {/* CHARTS */}
            <div className="charts-grid">
              <div className="chart-card">
                <h3>Daily Bookings</h3>
                <div className="chart-container">
                  <div className="bar-chart">
                    {stats.charts.dailyBookings.map((day, index) => (
                      <div key={index} className="bar-item">
                        <div className="bar-label">{day.date}</div>
                        <div className="bar-wrapper">
                          <div 
                            className="bar" 
                            style={{ height: `${(day.count / 100) * 100}%` }}
                          ></div>
                        </div>
                        <div className="bar-value">{day.count}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            
              <div className="chart-card">
                <h3>Popular Services</h3>
                <div className="chart-container">
                  <div className="services-list">
                    {stats.charts.popularServices.map((service, index) => (
                      <div key={index} className="service-item">
                        <span className="service-name">{service.service}</span>
                        <div className="service-bar">
                          <div 
                            className="service-fill"
                            style={{ width: `${(service.count / 120) * 100}%` }}
                          ></div>
                        </div>
                        <span className="service-count">{service.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="users-content">
            <div className="content-header">
              <h2>User Management</h2>
              <p>Total Users: {users.length}</p>
            </div>
            
            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id}>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar-small">
                            {user.name?.charAt(0) || 'U'}
                          </div>
                          {user.name}
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td>{user.phone || 'N/A'}</td>
                      <td>
                        <span className={`role-badge ${user.role}`}>
                          {user.role}
                        </span>
                      </td>
                      <td>{formatDate(user.createdAt)}</td>
                      <td>
                        <button 
                          className="action-btn danger"
                          onClick={() => handleDeleteUser(user._id, user.name)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SALONS TAB */}
        {activeTab === 'salons' && (
          <div className="salons-content">
            <div className="content-header">
              <h2>Salon Management</h2>
              <p>Total Salons: {salons.length}</p>
            </div>
            
            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Salon Name</th>
                    <th>Owner</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>City</th>
                    <th>Verified</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {salons.map(salon => (
                    <tr key={salon._id}>
                      <td>
                        <strong>{salon.name || 'Unnamed Salon'}</strong>
                      </td>
                      <td>{salon.ownerId?.name || 'N/A'}</td>
                      <td>{salon.email || 'N/A'}</td>
                      <td>{salon.phone || 'N/A'}</td>
                      <td>{salon.city || 'N/A'}</td>
                      <td>
                        <span className={`status-badge ${salon.verified ? 'success' : 'warning'}`}>
                          {salon.verified ? '✅ Verified' : '⏳ Pending'}
                        </span>
                      </td>
                      <td>
                        <button 
                          className={`action-btn ${salon.verified ? 'warning' : 'success'}`}
                          onClick={() => handleVerifySalon(salon._id, salon.verified)}
                        >
                          {salon.verified ? 'Unverify' : 'Verify'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* APPOINTMENTS TAB */}
        {activeTab === 'appointments' && (
          <div className="appointments-content">
            <div className="content-header">
              <h2>Appointment Management</h2>
              <p>Total Appointments: {appointments.length}</p>
            </div>
            
            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Salon</th>
                    <th>Service</th>
                    <th>Date & Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map(appointment => (
                    <tr key={appointment._id}>
                      <td>
                        <div className="customer-cell">
                          <div className="customer-avatar">
                            {appointment.customerName?.charAt(0) || 'C'}
                          </div>
                          <div>
                            <strong>{appointment.customerName}</strong>
                            <br />
                            <small>{appointment.phone}</small>
                          </div>
                        </div>
                      </td>
                      <td>{appointment.salon}</td>
                      <td>{appointment.service}</td>
                      <td>
                        {formatDate(appointment.date)}
                        <br />
                        <small>{appointment.time}</small>
                      </td>
                      <td>
                        <span className={`status-badge ${formatStatusBadge(appointment.status)}`}>
                          {appointment.status}
                        </span>
                      </td>
                      <td>
                        <div className="appointment-actions">
                          {appointment.status !== 'confirmed' && (
                            <button 
                              className="action-btn success"
                              onClick={() => handleUpdateAppointment(appointment._id, 'confirmed')}
                            >
                              Confirm
                            </button>
                          )}
                          {appointment.status !== 'cancelled' && (
                            <button 
                              className="action-btn danger"
                              onClick={() => handleUpdateAppointment(appointment._id, 'cancelled')}
                            >
                              Cancel
                            </button>
                          )}
                          {appointment.status !== 'completed' && (
                            <button 
                              className="action-btn info"
                              onClick={() => handleUpdateAppointment(appointment._id, 'completed')}
                            >
                              Complete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Admin;