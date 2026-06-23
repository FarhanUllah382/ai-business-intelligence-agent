import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.detail || error.message || 'Request failed';
    return Promise.reject(new Error(message));
  }
);

export const startAnalysis = (payload) => api.post('/analyze', payload);
export const getJobStatus = (jobId) => api.get(`/jobs/${jobId}/status`);
export const getJobResult = (jobId) => api.get(`/jobs/${jobId}`);
export const listJobs = () => api.get('/jobs');
export const deleteJob = (jobId) => api.delete(`/jobs/${jobId}`);
export const healthCheck = () => api.get('/health');

export default api;
