import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const getGuestId = () => {
  let id = localStorage.getItem('guestId');
  if (!id) {
    id = 'guest_' + Math.random().toString(36).substr(2, 9) + Date.now();
    localStorage.setItem('guestId', id);
  }
  return id;
};

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    config.headers['x-guest-id'] = getGuestId();
  }
  return config;
});

export const expensesApi = {
  getAll: (params = {}) => api.get('/expenses', { params }),
  getSummary: () => api.get('/expenses/summary'),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.patch(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
  exportCsv: () => {
    const token = localStorage.getItem('token');
    const guestId = getGuestId();
    const headers = token
      ? { Authorization: `Bearer ${token}` }
      : { 'x-guest-id': guestId };

    return fetch(`${BASE_URL}/expenses/export/csv`, { headers })
      .then(r => r.blob())
      .then(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `expenses-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      });
  },
};

export const authApi = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  setLimit: (dailyLimit) => api.patch('/auth/limit', { dailyLimit }),
};

export { getGuestId };
export default api;
