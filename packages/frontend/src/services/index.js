import apiClient from './api';

// Auth Services
export const authService = {
    login: async (email, password) => {
        const response = await apiClient.post('/auth/login', { email, password });
        return response.data;
    },

    // ⭐ NUEVO: Servicio de registro
    register: async (userData) => {
        const response = await apiClient.post('/auth/register', userData);
        return response.data;
    },

    logout: async () => {
        try {
            await apiClient.post('/auth/logout');
        } catch (error) {
            console.error('Logout error:', error);
        }
    },

    getProfile: async () => {
        const response = await apiClient.get('/users/me');
        return response.data;
    },
};

// Company Services
export const companyService = {
    create: async (companyData) => {
        const response = await apiClient.post('/companies', companyData);
        return response.data;
    },

    getById: async (id) => {
        const response = await apiClient.get(`/companies/${id}`);
        return response.data;
    },

    getByCode: async (code) => {
        const response = await apiClient.get(`/companies/code/${code}`);
        return response.data;
    },

    requestJoin: async (userId, secretCode) => {
        const response = await apiClient.post('/companies/join-request', { userId, secretCode });
        return response.data;
    },

    getRequests: async (companyId) => {
        const response = await apiClient.get(`/companies/${companyId}/join-requests`);
        return response.data;
    },

    approveRequest: async (requestId) => {
        await apiClient.post(`/companies/join-requests/${requestId}/approve`);
    },

    rejectRequest: async (requestId) => {
        await apiClient.post(`/companies/join-requests/${requestId}/reject`);
    }
};

// User Services (operaciones autenticadas)
export const userService = {
    getAll: async () => {
        const response = await apiClient.get('/users');
        return response.data;
    },

    getById: async (id) => {
        const response = await apiClient.get(`/users/${id}`);
        return response.data;
    },

    update: async (id, userData) => {
        const response = await apiClient.put(`/users/${id}`, userData);
        return response.data;
    },

    delete: async (id) => {
        await apiClient.delete(`/users/${id}`);
    },

    getTasks: async (userId) => {
        const response = await apiClient.get(`/users/${userId}/tasks`);
        return response.data;
    },

    getMembersByCompany: async (companyId) => {
        const response = await apiClient.get(`/companies/${companyId}/members`);
        return response.data;
    },

    removeMember: async (companyId, userId) => {
        await apiClient.delete(`/companies/${companyId}/members/${userId}`);
    }
};

// Project Services
export const projectService = {
    getAll: async () => {
        const response = await apiClient.get('/projects');
        return response.data;
    },

    getByCompany: async (companyId) => {
        const response = await apiClient.get(`/companies/${companyId}/projects`);
        return response.data;
    },

    getById: async (id) => {
        const response = await apiClient.get(`/projects/${id}`);
        return response.data;
    },

    create: async (projectData) => {
        const response = await apiClient.post('/projects', projectData);
        return response.data;
    },

    update: async (id, projectData) => {
        const response = await apiClient.put(`/projects/${id}`, projectData);
        return response.data;
    },

    delete: async (id) => {
        await apiClient.delete(`/projects/${id}`);
    },

    getTasks: async (projectId) => {
        const response = await apiClient.get(`/projects/${projectId}/tasks`);
        return response.data;
    },
};


// Task Services
export const taskService = {
    getAll: async (filters = {}) => {
        const params = new URLSearchParams();
        if (filters.projectId) params.append('projectId', filters.projectId);
        if (filters.assignedUserId) params.append('assignedUserId', filters.assignedUserId);
        if (filters.priority) params.append('priority', filters.priority);

        const response = await apiClient.get(`/tasks?${params.toString()}`);
        return response.data;
    },

    getById: async (id) => {
        const response = await apiClient.get(`/tasks/${id}`);
        return response.data;
    },

    create: async (taskData) => {
        const response = await apiClient.post('/tasks', taskData);
        return response.data;
    },

    update: async (id, taskData) => {
        const response = await apiClient.put(`/tasks/${id}`, taskData);
        return response.data;
    },

    updateStatus: async (id, status) => {
        const response = await apiClient.patch(`/tasks/${id}/status`, { status });
        return response.data;
    },


    delete: async (id) => {
        await apiClient.delete(`/tasks/${id}`);
    },
};

// Notification Services
export const notificationService = {
    getByUser: async (userId) => {
        const response = await apiClient.get(`/notifications/user/${userId}`);
        return response.data;
    },
    markAsRead: async (id) => {
        await apiClient.patch(`/notifications/${id}/read`);
    },
    markAllAsRead: async (userId) => {
        await apiClient.post(`/notifications/user/${userId}/read-all`);
    },
    delete: async (id) => {
        await apiClient.delete(`/notifications/${id}`);
    }
};