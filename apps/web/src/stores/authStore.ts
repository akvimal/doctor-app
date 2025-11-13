import { create } from 'zustand'
import api from '@/lib/api'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  tenant: {
    id: string
    name: string
    slug: string
  }
}

interface AuthState {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (tenantSlug: string, email: string, password: string) => Promise<void>
  logout: () => void
  checkAuth: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (tenantSlug: string, email: string, password: string) => {
    try {
      // Set tenant context
      localStorage.setItem('tenantSlug', tenantSlug)

      const response = await api.post('/auth/login', {
        email,
        password,
      })

      const { accessToken, refreshToken, user } = response.data.data

      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)

      set({
        user,
        accessToken,
        isAuthenticated: true,
        isLoading: false,
      })
    } catch (error: any) {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('tenantSlug')
      throw new Error(error.response?.data?.message || 'Login failed')
    }
  },

  logout: () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('tenantSlug')

    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
    })
  },

  checkAuth: async () => {
    console.log('[checkAuth] Starting...')

    // Only run on client side
    if (typeof window === 'undefined') {
      console.log('[checkAuth] Not on client side, skipping')
      set({ isLoading: false, isAuthenticated: false })
      return
    }

    const token = localStorage.getItem('accessToken')
    const tenantSlug = localStorage.getItem('tenantSlug')

    console.log('[checkAuth] Token exists:', !!token)
    console.log('[checkAuth] TenantSlug:', tenantSlug)

    if (!token || !tenantSlug) {
      console.log('[checkAuth] Missing token or tenantSlug, clearing auth')
      // Clear everything if either is missing
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('tenantSlug')
      set({
        user: null,
        accessToken: null,
        isLoading: false,
        isAuthenticated: false
      })
      return
    }

    try {
      console.log('[checkAuth] Calling /auth/me...')
      const response = await api.get('/auth/me')
      console.log('[checkAuth] Response:', response.data)

      const user = response.data.data.user
      console.log('[checkAuth] User:', user)

      set({
        user: user,
        accessToken: token,
        isAuthenticated: true,
        isLoading: false,
      })
      console.log('[checkAuth] Auth state set successfully')
    } catch (error) {
      console.error('[checkAuth] Error:', error)
      // Only clear and set state if we're still mounted
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('tenantSlug')
      }
      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
      })
    }
  },
}))
