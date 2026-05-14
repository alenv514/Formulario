import axios from 'axios';

// En producción (Vercel), usará la variable de entorno VITE_API_URL
// En desarrollo, usará localhost:3001
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  const user = localStorage.getItem('rfc_user');
  if (user) {
    const parsed = JSON.parse(user);
    config.headers['x-user-role'] = parsed.role;
  }
  return config;
});

export default api;

