import { create } from 'zustand'

export const useToastStore = create((set, get) => ({
  toasts: [],

  addToast: ({ title, description, variant = 'default', duration = 5000 }) => {
    const id = Date.now()
    const toast = { id, title, description, variant }
    
    set(state => ({ toasts: [...state.toasts, toast] }))
    
    if (duration > 0) {
      setTimeout(() => {
        get().removeToast(id)
      }, duration)
    }
    
    return id
  },

  removeToast: (id) => {
    set(state => ({ 
      toasts: state.toasts.filter(t => t.id !== id) 
    }))
  },

  clearToasts: () => {
    set({ toasts: [] })
  },
}))

// Helper functions
export const toast = {
  success: (title, description) => {
    useToastStore.getState().addToast({ title, description, variant: 'success' })
  },
  error: (title, description) => {
    useToastStore.getState().addToast({ title, description, variant: 'destructive' })
  },
  info: (title, description) => {
    useToastStore.getState().addToast({ title, description, variant: 'default' })
  },
}
