import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Replace with your actual Render backend URL
const BASE_URL = 'https://bloodlink-server-g6ee.onrender.com/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach the token to every request
api.interceptors.request.use(
  async (config) => {
    try {
      // We use 'hospitalToken' to distinguish from 'donorToken' 
      // if you are developing both on the same machine/emulator
      const token = await SecureStore.getItemAsync('hospitalToken');

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Token retrieval error:", error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to handle global errors (like 401 Unauthorized)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Logic for session expiration
      console.warn("Session expired or unauthorized");
      // You could trigger a logout event here
    }
    return Promise.reject(error);
  }
);

export default api;