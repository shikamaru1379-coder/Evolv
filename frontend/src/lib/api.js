import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/update-profile', data),
}

// Posts API
export const postsAPI = {
  getPosts: (params) => api.get('/posts', { params }),
  getPost: (id) => api.get(`/posts/${id}`),
  createPost: (data) => api.post('/posts', data),
  likePost: (id) => api.post(`/posts/${id}/like`),
  unlikePost: (id) => api.post(`/posts/${id}/unlike`),
  getComments: (postId) => api.get(`/posts/${postId}/comments`),
  addComment: (postId, data) => api.post(`/posts/${postId}/comments`, data),
}

// AI Chat API
export const aiAPI = {
  chat: (data) => api.post('/ai/chat', data),
  getConversations: () => api.get('/conversations'),
  getConversationMessages: (id) => api.get(`/conversations/${id}/messages`),
}

// Progress API
export const progressAPI = {
  getProgress: (params) => api.get('/progress', { params }),
  addProgress: (data) => api.post('/progress', data),
  getStats: () => api.get('/progress/stats'),
}

// Instructor API
export const instructorAPI = {
  getClients: () => api.get('/instructor/clients'),
  addClient: (data) => api.post('/instructor/clients', data),
  getClientDetails: (clientId) => api.get(`/instructor/client/${clientId}`),
  analyzeClient: (clientId) => api.get(`/instructor/client/${clientId}/analysis`),
  getDashboard: () => api.get('/instructor/dashboard'),
}

// Wellness API
export const wellnessAPI = {
  ingestContent: (data) => api.post('/wellness/ingest', data),
  getKnowledgeCount: () => api.get('/wellness/knowledge/count'),
  search: (data) => api.post('/wellness/search', data),
}

// Users API
export const usersAPI = {
  searchUsers: (params) => api.get('/users/search', { params }),
  getInstructors: () => api.get('/instructors'),
}

export default api
