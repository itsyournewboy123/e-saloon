import axios from "axios";

const API = axios.create({
  baseURL:
    process.env.NODE_ENV === "production"
      ? "https://e-saloon-1.onrender.com/api"
      : "http://localhost:5000/api",
});

// Registration function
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

// Login function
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