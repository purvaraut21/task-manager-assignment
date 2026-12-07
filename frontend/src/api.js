import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/',
  headers: { 'Content-Type': 'application/json' },
});

export const getTasks = (params = {}) => api.get('tasks/', { params });
export const createTask = (data) => api.post('tasks/', data);
export const updateTask = (id, data) => api.patch(`tasks/${id}/`, data);
export const deleteTask = (id) => api.delete(`tasks/${id}/`);
export const getSummary = () => api.get('summary/');
export default api;
