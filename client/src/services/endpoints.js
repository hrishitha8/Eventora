import api from './api';

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  list: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  toggleStatus: (id, isActive) => api.patch(`/users/${id}/status`, { isActive }),
  submitContact: (data) => api.post('/contact', data),
};

export const eventAPI = {
  list: (params) => api.get('/events', { params }),
  getById: (id) => api.get(`/events/${id}`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  remove: (id) => api.delete(`/events/${id}`),
  uploadImage: (formData) =>
    api.post('/events/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getStats: () => api.get('/events/stats'),
  getCategories: () => api.get('/categories'),
};

export const registrationAPI = {
  create: (data) => api.post('/registrations', data),
  getMy: (params) => api.get('/registrations/my', { params }),
  listAll: (params) => api.get('/registrations', { params }),
  updateStatus: (id, data) => api.patch(`/registrations/${id}/status`, data),
  cancelOrDelete: (id) => api.delete(`/registrations/${id}`),
};

export const volunteerAPI = {
  apply: (data) => api.post('/volunteers/apply', data),
  getMy: (params) => api.get('/volunteers/my', { params }),
  withdraw: (id) => api.patch(`/volunteers/${id}/withdraw`),
  listAll: (params) => api.get('/volunteers', { params }),
  getById: (id) => api.get(`/volunteers/${id}`),
  updateStatus: (id, data) => api.patch(`/volunteers/${id}/status`, data),
};

export const documentAPI = {
  upload: (formData) =>
    api.post('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  list: (params) => api.get('/documents', { params }),
  download: (id) => api.get(`/documents/${id}/download`, { responseType: 'blob' }),
  remove: (id) => api.delete(`/documents/${id}`),
};

export const notificationAPI = {
  list: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  remove: (id) => api.delete(`/notifications/${id}`),
};

export const attendanceAPI = {
  mark: (data) => api.post('/attendance', data),
  getByEvent: (eventId) => api.get(`/attendance/event/${eventId}`),
};

export const dashboardAPI = {
  user: () => api.get('/dashboard/user'),
  admin: () => api.get('/dashboard/admin'),
};

export const reportAPI = {
  overview: (params) => api.get('/reports/overview', { params }),
  events: (params) => api.get('/reports/events', { params }),
  registrations: (params) => api.get('/reports/registrations', { params }),
  volunteers: (params) => api.get('/reports/volunteers', { params }),
  history: () => api.get('/reports/history'),
  exportCsv: (params) => api.get('/reports/export', { params, responseType: 'blob' }),
};
