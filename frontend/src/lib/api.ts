import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { getAccessToken, setTokens, clearTokens, getRefreshToken } from '../utils/auth';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
}> = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }).catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = getRefreshToken();
        if (!refreshToken) throw new Error('No refresh token');

        const response = await axios.post('/api/auth/refresh', { refreshToken }, { withCredentials: true });
        const { accessToken } = response.data.data;

        setTokens(accessToken, refreshToken);
        api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (err) {
        processQueue(err as Error, null);
        clearTokens();
        window.location.href = '/login';
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;

export const endpoints = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    me: '/auth/me',
  },
  assessments: {
    create: '/assessments',
    list: '/assessments/my',
    get: (id: string) => `/assessments/${id}`,
  },
  doctors: {
    list: '/doctors',
    get: (id: string) => `/doctors/${id}`,
    specialties: '/doctors/specialties/list',
  },
  appointments: {
    create: '/appointments',
    list: '/appointments/my',
    get: (id: string) => `/appointments/${id}`,
    update: (id: string) => `/appointments/${id}`,
  },
  hospital: {
    myHospital: '/hospital/my-hospital',
    appointments: '/hospital/appointments',
    doctors: '/hospital/doctors',
    doctor: (id: string) => `/hospital/doctors/${id}`,
  },
  staff: {
    pendingHospitals: '/staff/hospitals/pending',
    approveHospital: (id: string) => `/staff/hospitals/${id}/approve`,
    analytics: '/staff/analytics',
    auditLogs: '/staff/audit-logs',
  },
  chat: {
    create: '/chat',
    list: '/chat/my',
    get: (id: string) => `/chat/${id}`,
    messages: (id: string) => `/chat/${id}/messages`,
    assign: (id: string) => `/chat/${id}/assign`,
    close: (id: string) => `/chat/${id}/close`,
    advisorQueue: '/chat/advisor/queue',
  },
  dashboard: {
    customer: '/dashboard/customer',
    hospital: '/dashboard/hospital',
  },
} as const;