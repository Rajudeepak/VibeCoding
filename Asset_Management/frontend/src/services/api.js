import axios from 'axios';

// Create an Axios instance configured to communicate with the backend API.
const apiClient = axios.create({
  baseURL: 'https://cts-vibeappau5102-2.azurewebsites.net/api', // The base URL for all API requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the token in headers
apiClient.interceptors.request.use(
  (config) => {
    // In a real app, you would get the user info from a state management library (like Redux or Context)
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    if (userInfo && userInfo.token) {
      config.headers.Authorization = `Bearer ${userInfo.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Export functions that use the configured client to make API calls.
// --- Asset Management Functions ---
// These are now protected and require a valid token.
export const getAssets = (params) => apiClient.get('/assets', { params });
export const getStats = (params) => apiClient.get('/assets/stats', { params });
// Export assets to CSV
export const exportAssets = (params = {}) => {
  return apiClient.get('/assets/export', {
    params,
    responseType: 'blob', // Important: This tells axios to handle the response as a file
  });
};
export const createAsset = (asset) => apiClient.post('/assets', asset);
export const updateAsset = (id, asset) => apiClient.put(`/assets/${id}`, asset);
export const deleteAsset = (id) => apiClient.delete(`/assets/${id}`);

// --- Authentication Functions ---
export const login = (email, password) => apiClient.post('/auth/login', { email, password });
export const register = (email, password) => apiClient.post('/auth/register', { email, password });