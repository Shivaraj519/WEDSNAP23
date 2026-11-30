import { useAuthStore } from '@/stores/authStore'

export function useAuth() {
  const { admin, isAuthenticated, isLoading, error, login, logout, clearError } = useAuthStore()
  return { admin, isAuthenticated, isLoading, error, login, logout, clearError }
}
