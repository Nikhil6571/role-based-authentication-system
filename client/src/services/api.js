import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Auto-attach JWT on every request
API.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  register:       (data) => API.post('/auth/register', data),
  login:          (data) => API.post('/auth/login',    data),
  me:             ()     => API.get('/auth/me'),
  updateProfile:  (data) => API.put('/auth/profile',  data),
  updatePassword: (data) => API.put('/auth/password', data),
  // Avatar uses multipart/form-data — pass a FormData object
  uploadAvatar: (formData) =>
    API.put('/auth/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getAllUsers:    ()             => API.get('/admin/users'),
  getUserById:   (id)           => API.get(`/admin/users/${id}`),
  updateRole:    (id, role)     => API.put(`/admin/users/${id}/role`, { role }),
  deleteUser:    (id)           => API.delete(`/admin/users/${id}`),
};

export default API;
