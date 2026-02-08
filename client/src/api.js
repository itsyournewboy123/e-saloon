import axios from "axios";

const API = axios.create({
  baseURL:
    process.env.NODE_ENV === "production"
      ? "https://e-saloon-1.onrender.com/api"
      : "http://localhost:5000/api",
});

// Add request interceptor for user token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  const adminToken = localStorage.getItem('adminToken');
  
  // Use admin token for admin routes
  if (adminToken && config.url.includes('/admin/')) {
    config.headers['Authorization'] = `Bearer ${adminToken}`;
  }
  // Use regular token for other authenticated routes
  else if (token && !config.url.includes('/register') && !config.url.includes('/login')) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  
  return config;
});

// User API functions
export const registerUser = async (userData) => {
  try {
    const response = await API.post("/register", userData);
    return response.data;
  } catch (error) {
    console.error("Registration API error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Registration failed",
      }
    );
  }
};

export const loginUser = async (credentials) => {
  try {
    const response = await API.post("/login", credentials);
    if (response.data.success && response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user)); // Store user data
    }
    return response.data;
  } catch (error) {
    console.error("Login API error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Login failed",
      }
    );
  }
};

// Salon/Shop API functions
export const registerSalon = async (salonData) => {
  try {
    const response = await API.post("/salons/register", salonData);
    return response.data;
  } catch (error) {
    console.error("Salon registration API error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Salon registration failed",
      }
    );
  }
};

// CORRECTED: Get all shops function
export const getAllShops = async (queryParams = '') => {
  try {
    const response = await API.get(`/shops${queryParams ? `?${queryParams}` : ''}`);
    return response.data;
  } catch (error) {
    console.error("Get shops API error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Failed to fetch shops",
      }
    );
  }
};

export const getRecentShops = async (limit = 6) => {
  try {
    const response = await API.get(`/shops/recent?limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error("Get recent shops API error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Failed to fetch recent shops",
      }
    );
  }
};

export const getShopDetails = async (id) => {
  try {
    const response = await API.get(`/shops/${id}`);
    return response.data;
  } catch (error) {
    console.error("Get shop details API error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Failed to fetch shop details",
      }
    );
  }
};

export const searchShops = async (query, location, service) => {
  try {
    const params = new URLSearchParams();
    if (query) params.append('query', query);
    if (location) params.append('location', location);
    if (service) params.append('service', service);
    const response = await API.get(`/shops/search?${params.toString()}`);
    return response.data;
  } catch (error) {
    console.error("Search shops API error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Failed to search shops",
      }
    );
  }
};

// Appointment API functions
export const bookAppointment = async (appointmentData) => {
  try {
    const response = await API.post("/appointments/book", appointmentData);
    return response.data;
  } catch (error) {
    console.error("Appointment booking API error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Appointment booking failed",
      }
    );
  }
};

// ADMIN API FUNCTIONS
export const adminLogin = async (credentials) => {
  try {
    const response = await API.post("/admin/login", credentials);
    if (response.data.success && response.data.token) {
      localStorage.setItem('adminToken', response.data.token);
    }
    return response.data;
  } catch (error) {
    console.error("Admin login API error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Admin login failed",
      }
    );
  }
};

export const getDashboardStats = async () => {
  try {
    const response = await API.get("/admin/dashboard/stats");
    return response.data;
  } catch (error) {
    console.error("Get dashboard stats error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Failed to fetch dashboard stats",
      }
    );
  }
};

export const getAllUsers = async (page = 1, limit = 20) => {
  try {
    const response = await API.get(`/admin/users?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error("Get users error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Failed to fetch users",
      }
    );
  }
};

export const getAllSalons = async (page = 1, limit = 20) => {
  try {
    const response = await API.get(`/admin/salons?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error("Get salons error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Failed to fetch salons",
      }
    );
  }
};

export const getAllAppointments = async (page = 1, limit = 20) => {
  try {
    const response = await API.get(`/admin/appointments?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error("Get appointments error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Failed to fetch appointments",
      }
    );
  }
};

export const updateAppointmentStatus = async (id, status) => {
  try {
    const response = await API.put(`/admin/appointments/${id}/status`, { status });
    return response.data;
  } catch (error) {
    console.error("Update appointment status error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Failed to update appointment status",
      }
    );
  }
};

export const deleteUser = async (id) => {
  try {
    const response = await API.delete(`/admin/users/${id}`);
    return response.data;
  } catch (error) {
    console.error("Delete user error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Failed to delete user",
      }
    );
  }
};

export const verifySalon = async (id, verified) => {
  try {
    const response = await API.put(`/admin/salons/${id}/verify`, { verified });
    return response.data;
  } catch (error) {
    console.error("Verify salon error:", error.response || error);
    return (
      error.response?.data || {
        success: false,
        message: "Failed to verify salon",
      }
    );
  }
};

// Test connection
export const testAPI = () => API.get("/test");

export default API;