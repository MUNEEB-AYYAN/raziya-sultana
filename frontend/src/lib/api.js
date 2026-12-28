import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', timeout: 15000,   withCredentials: true
 });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('raziya-sultana_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(r => r, error => {
  if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
    localStorage.removeItem('raziya-sultana_token');
    window.dispatchEvent(new Event('raziya-sultana:unauthorized'));
  }
  return Promise.reject(error);
});
export default api;
