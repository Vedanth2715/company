import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  signup: (email, password, role, invite_code) =>
    api.post('/auth/signup', { email, password, role, invite_code }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  getCurrentUser: () => api.get('/auth/me'),
};

// Employee API
export const employeeAPI = {
  createProfile: (data) => api.post('/employee/profile', data),
  getProfile: () => api.get('/employee/profile'),
  updateProfile: (data) => api.put('/employee/profile', data),
  createProject: (data) => api.post('/projects', data),
  updateProject: (projectId, data) =>
    api.put(`/projects/${projectId}`, data),
  getProjects: (employeeId) =>
    api.get(`/projects/employee/${employeeId}`),
  createFeedback: (data) => api.post('/feedback', data),
  getFeedback: (employeeId) =>
    api.get(`/feedback/employee/${employeeId}`),
};

// Admin API
export const adminAPI = {
  getAllEmployees: () => api.get('/admin/employees'),
  getEmployeeDetails: (employeeId) =>
    api.get(`/admin/employee/${employeeId}`),
  approveEmployee: (employeeId, data) =>
    api.post(`/admin/approve/${employeeId}`, data),
  getDashboardStats: () => api.get('/admin/dashboard/stats'),
  approvalsLastUpdated: () => api.get('/admin/approvals/last-updated'),
  getFeedbackFactors: (params) => api.get('/admin/feedback/factors', { params }),
  exportEmployeeReport: (employeeId) =>
    api.get(`/export/employee/${employeeId}`, {
      responseType: 'blob',
    }),
  exportCompanyDashboard: () =>
    api.get('/export/company-dashboard', {
      responseType: 'blob',
    }),
  exportVerifiedEmployeesReport: (format = 'excel') =>
    api.get('/export/verified-employees', {
      params: { format },
      responseType: 'blob',
    }),
  importEmployees: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post('/admin/import-employees', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  // SSE helper: subscribe to approval updates
  subscribeToApprovalUpdates: (onEvent, onError) => {
    const token = localStorage.getItem('access_token');
    const eventSource = new EventSource(`${API_BASE_URL}/sse/approvals?token=${encodeURIComponent(token || '')}`);
    
    eventSource.addEventListener('open', () => {
      if (onEvent) onEvent({ type: 'connected' });
    });

    eventSource.addEventListener('message', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (onEvent) onEvent(data);
      } catch (err) {
        console.error('SSE parse error', err);
      }
    });

    eventSource.addEventListener('error', (err) => {
      if (onError) onError(err);
      eventSource.close();
    });

    return eventSource;
  },
};

export default api;
