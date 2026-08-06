import axios from "axios";

// NOTE: this previously pointed at :5001 while the backend (cmp_api/server.js)
// listens on :5000 by default — every request silently failed/hung because
// nothing was listening on 5001. Fixed to match the backend, and made
// configurable via VITE_API_URL so it also works once deployed.
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

apiClient.interceptors.request.use(
  (config) => {
    // If data is an instance of FormData, axios sets the header automatically.
    // However, we can be explicit or add other custom logic here.
    if (config.data instanceof FormData) {
      // Browsers will set the boundary automatically, so it's often best NOT to manually set 'Content-Type'
      // but if we were to, it would be 'multipart/form-data'.
      // config.headers["Content-Type"] = "multipart/form-data";
    } else {
      config.headers["Content-Type"] = "application/json";
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle global errors like 401 Unauthorized
    if (error.response?.status === 401) {
      // Optional: Handle auto-logout or redirect here if not using AuthContext for it
      console.error("Unauthorized! Redirecting to login...");
    }
    return Promise.reject(error);
  },
);

export default apiClient;