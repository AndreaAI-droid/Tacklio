import { defineStore } from 'pinia'
import { supabase } from '../services/supabaseClient'
import { authService } from '../services/authService'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    loading: true
  }),
  actions: {
    async init() {
      // Obtener sesión actual
      const { data: { session } } = await supabase.auth.getSession()
      this.user = session?.user || null
      this.loading = false

      // Escuchar cambios de autenticación
      supabase.auth.onAuthStateChange((event, session) => {
        this.user = session?.user || null
        this.loading = false
      })
    },

    async login(email, password) {
      const user = await authService.signIn(email, password)
      this.user = user
      return user
    },

    async register(email, password, username) {
      const user = await authService.signUp(email, password, username)
      this.user = user
      return user
    },

    async logout() {
      await authService.signOut()
      this.user = null
    }
  }
})