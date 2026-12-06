import axios from 'axios';
import { clearSession, getToken } from '../utils/session';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// One shared Axios instance for every API call
const client = axios.create({
  baseURL: `${API_URL}/api/v1`,
  timeout: 15000
});

// Request interceptor: attach the JWT to every request as "Authorization: Bearer <jwt>"
client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor: a 401 on a protected request means the token is missing,
// invalid or expired, so the session is cleared and the user goes to the login page.
// (A 401 from /user/login just means wrong credentials and is shown on the form.)
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRequest = error.config?.url?.startsWith('/user/');
    if (error.response?.status === 401 && !isAuthRequest) {
      clearSession();
      window.location.replace('/login?expired=1');
    }
    return Promise.reject(error);
  }
);

export default client;
