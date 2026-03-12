import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  withCredentials: true, // Important for cookies (JWT)
});

// Interceptor for handling global errors (e.g., 401 Unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Handle unauthorized (e.g., redirect to login or clear state)
      // Usually done via Context, but we can emit a custom event or just let Context handle it
    }
    return Promise.reject(error);
  }
);

export default api;
