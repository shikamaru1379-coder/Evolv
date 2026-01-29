import { create } from 'zustand'
import { authAPI } from '../lib/api'
import { mockUsers, DEMO_MODE_KEY, setDemoMode, isDemoMode } from '../lib/mockData'

export const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,
  error: null,
  isDemoMode: isDemoMode(),

  login: async (email, password) => {
    set({ isLoading: true, error: null })
    try {
      const response = await authAPI.login({ email, password })
      const { token, user } = response.data
      
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      setDemoMode(false)
      
      set({ 
        user, 
        token, 
        isAuthenticated: true, 
        isLoading: false,
        isDemoMode: false
      })
      
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.error || 'Login failed. Is the backend running?'
      set({ error: message, isLoading: false })
      return { success: false, error: message }
    }
  },

  // Demo login - no backend required
  loginDemo: (role = 'user') => {
    const user = role === 'instructor' ? mockUsers.instructor : mockUsers.user
    const token = 'demo-token-' + Date.now()
    
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    setDemoMode(true)
    
    set({ 
      user, 
      token, 
      isAuthenticated: true, 
      isLoading: false,
      isDemoMode: true
    })
    
    return { success: true }
  },

  register: async (data) => {
    set({ isLoading: true, error: null })
    try {
      const response = await authAPI.register(data)
      const { token, user } = response.data
      
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      setDemoMode(false)
      
      set({ 
        user, 
        token, 
        isAuthenticated: true, 
        isLoading: false,
        isDemoMode: false
      })
      
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.error || 'Registration failed. Is the backend running?'
      set({ error: message, isLoading: false })
      return { success: false, error: message }
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setDemoMode(false)
    set({ 
      user: null, 
      token: null, 
      isAuthenticated: false,
      isDemoMode: false
    })
  },

  updateProfile: async (data) => {
    const { isDemoMode } = get()
    
    if (isDemoMode) {
      // In demo mode, just update local state
      const currentUser = get().user
      const updatedUser = { ...currentUser, ...data }
      localStorage.setItem('user', JSON.stringify(updatedUser))
      set({ user: updatedUser })
      return { success: true }
    }
    
    set({ isLoading: true, error: null })
    try {
      const response = await authAPI.updateProfile(data)
      const user = response.data
      
      localStorage.setItem('user', JSON.stringify(user))
      set({ user, isLoading: false })
      
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.error || 'Update failed'
      set({ error: message, isLoading: false })
      return { success: false, error: message }
    }
  },

  refreshUser: async () => {
    const { isDemoMode } = get()
    if (isDemoMode) return // Skip in demo mode
    
    try {
      const response = await authAPI.getMe()
      const user = response.data
      
      localStorage.setItem('user', JSON.stringify(user))
      set({ user })
    } catch (error) {
      // Token might be invalid
      get().logout()
    }
  },

  clearError: () => set({ error: null }),
}))
