import axios from 'axios';

let rawBaseURL = process.env.NEXT_PUBLIC_API_URL;

if (!rawBaseURL) {
  // On live production site, don't fallback to localhost, show error instead
  rawBaseURL = typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
    ? 'MISSING_API_URL_IN_VERCEL_SETTINGS' 
    : 'http://localhost:5000/api';
} else {
  // Ensure it ends with /api
  if (!rawBaseURL.endsWith('/api')) {
    rawBaseURL = rawBaseURL.replace(/\/$/, '') + '/api';
  }
}

const api = axios.create({
  baseURL: rawBaseURL,
  withCredentials: true,
});

// Interceptor to attach access token if available in memory
let accessToken = '';

export const setAccessToken = (token: string) => {
  accessToken = token;
};

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// Interceptor to handle token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    console.error('API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
      help: "If you see localhost:5000 on a live site, you MUST set NEXT_PUBLIC_API_URL in Vercel settings."
    });

    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const { data } = await axios.post(
          `${api.defaults.baseURL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        setAccessToken(data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (err) {
        // Refresh failed, user needs to login
        return Promise.reject(err);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
