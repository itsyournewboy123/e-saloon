import axios from "axios";

const API = axios.create({
  baseURL:
    process.env.NODE_ENV === "production"
      ? "https://e-saloon-1.onrender.com/api"
      : "http://localhost:5000/api",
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

// Salon API functions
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

// Test connection
export const testAPI = () => API.get("/test");

export default API;