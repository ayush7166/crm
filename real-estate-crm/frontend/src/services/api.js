import axios from 'axios';

const TOKEN_KEY = 'crm_token';
const USER_KEY = 'crm_user';

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle responses + 401 redirect
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.location.href = '/login';
    }
    const message =
      error.response?.data?.message ||
      error.response?.data?.errors?.[0]?.msg ||
      error.message ||
      'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

export const leadAPI = {
  getAll:  (params) => api.get('/leads', { params }),
  getById: (id)     => api.get(`/leads/${id}`),
  create:  (data)   => api.post('/leads', data),
  update:  (id, data) => api.put(`/leads/${id}`, data),
  delete:  (id)     => api.delete(`/leads/${id}`),
  addNote: (id, data) => api.post(`/leads/${id}/notes`, data),
  export:  (params) => api.get('/leads/export', { params, responseType: 'blob' }),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

export const userAPI = {
  getAll:        ()          => api.get('/users'),
  getDirectory:  ()          => api.get('/users/directory'),
  create:        (data)      => api.post('/users', data),
  update:        (id, data)  => api.put(`/users/${id}`, data),
  resetPassword: (id, temporaryPassword) => api.post(`/users/${id}/reset-password`, { temporaryPassword }),
  delete:        (id)        => api.delete(`/users/${id}`),
};

export const authAPI = {
  changePassword: (data) => api.put('/auth/change-password', data),
};

export default api;
