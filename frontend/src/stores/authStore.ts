import { create } from 'zustand'
import { authApi } from '@/services/api'
import type { AdminUser } from '@/types'

interface AuthState {
  admin: AdminUser | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  checkAuth: () => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthState & AuthActions>((set) => ({
  admin: null,
  token: localStorage.getItem('wedsnap_token'),
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null })
    try {
      const data = await authApi.login(email, password)
      localStorage.setItem('wedsnap_token', data.access_token)
      localStorage.setItem('wedsnap_admin', JSON.stringify({ id: data.admin_id, email: data.email, full_name: data.full_name }))
      set({
        token: data.access_token,
        admin: { id: data.admin_id, email: data.email, full_name: data.full_name, is_active: true, created_at: '' },
        isAuthenticated: true,
        isLoading: false,
        error: null,
      })
    } catch (error: any) {
      const message = error?.response?.data?.detail || 'Login failed. Please check your credentials.'
      set({ isLoading: false, error: message, isAuthenticated: false })
      throw new Error(message)
    }
  },

  logout: () => {
    localStorage.removeItem('wedsnap_token')
    localStorage.removeItem('wedsnap_admin')
    set({ admin: null, token: null, isAuthenticated: false })
  },

  checkAuth: async () => {
    const token = localStorage.getItem('wedsnap_token')
    if (!token) {
      set({ isLoading: false, isAuthenticated: false })
      return
    }
    set({ isLoading: true })
    try {
      const admin = await authApi.me()
      set({ admin, token, isAuthenticated: true, isLoading: false })
    } catch {
      localStorage.removeItem('wedsnap_token')
      localStorage.removeItem('wedsnap_admin')
      set({ admin: null, token: null, isAuthenticated: false, isLoading: false })
    }
  },

  clearError: () => set({ error: null }),
}))
