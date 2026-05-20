import { createRouter, createWebHashHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import { useAuthStore } from '../stores/authStore'

const routes = [
  { path: '/login', component: LoginView, meta: { requiresGuest: true } },
  { path: '/dashboard', component: DashboardView, meta: { requiresAuth: true } },
  { path: '/', redirect: '/dashboard' }
]

const router = createRouter({
  history: createWebHashHistory(), // modo hash para evitar errores 404 en rutas
  routes
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  // Esperar a que termine la carga si aún está inicializando
  if (authStore.loading) {
    await new Promise((resolve) => {
      const stop = authStore.$subscribe(() => {
        if (!authStore.loading) {
          stop()
          resolve()
        }
      })
    })
  }

  const isAuthenticated = !!authStore.user

  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
  } else if (to.meta.requiresGuest && isAuthenticated) {
    next('/dashboard')
  } else {
    next()
  }
})

export default router