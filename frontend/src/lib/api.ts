import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use((config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;

export const authActions = {
    login: (credentials: any) => api.post('/auth/login', credentials),
};

export const adminActions = {
    createProject: (data: any) => api.post('/projects', data),
    getProjects: () => api.get('/projects'),
    updateProjectState: (id: string, state: string) => api.patch(`/projects/${id}/state`, { state }),
    createUser: (data: any) => api.post('/users', data),
    getUsers: () => api.get('/users'),
};

export const laborerActions = {
    submitAttendance: (formData: FormData) => api.post('/attendance', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    submitUpdate: (data: any) => api.post('/updates', data),
};

export const dashboardActions = {
    getStats: () => api.get('/dashboard/stats'),
};
