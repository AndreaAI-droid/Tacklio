<template>
  <div class="auth-screen">
    <div class="auth-card">
      <div class="auth-logo">
        <span class="logo-text">Tacklo AI</span>
        <span class="logo-sub">by YisoTechnologies</span>
      </div>
      <div class="auth-tabs">
        <button :class="['auth-tab', { active: tab === 'login' }]" @click="tab = 'login'">Sign In</button>
        <button :class="['auth-tab', { active: tab === 'register' }]" @click="tab = 'register'">Register</button>
      </div>
      <form @submit.prevent="handleSubmit">
        <div v-if="tab === 'register'" class="form-group">
          <label>Username</label>
          <input v-model="username" type="text" required autocomplete="username" />
        </div>
        <div class="form-group">
          <label>Email</label>
          <input v-model="email" type="email" required autocomplete="email" />
        </div>
        <div class="form-group">
          <label>Password</label>
          <input v-model="password" type="password" required autocomplete="current-password" />
        </div>
        <div v-if="error" class="error-msg">{{ error }}</div>
        <button class="btn-primary btn-full" type="submit">
          {{ tab === 'login' ? 'Sign In' : 'Create Account' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/authStore'
import { useRouter } from 'vue-router'
import { validatePassword } from '../utils/validators'

const authStore = useAuthStore()
const router = useRouter()

const tab = ref('login')
const email = ref('')
const password = ref('')
const username = ref('')
const error = ref('')

async function handleSubmit() {
  error.value = ''
  try {
    if (tab.value === 'login') {
      await authStore.login(email.value, password.value)
    } else {
      // Validar contraseña antes de registrar
      if (!validatePassword(password.value)) {
        error.value = 'Password must be at least 8 characters.'
        return
      }
      await authStore.register(email.value, password.value, username.value)
    }
    await new Promise(r => setTimeout(r, 500))
    router.push('/dashboard')
  } catch (err) {
    console.error('Auth error:', err)
    // Mapeo de errores genéricos (M4)
    let userMessage = 'Authentication failed. Please try again.'
    if (err.message?.includes('rate limit')) {
      userMessage = 'Too many attempts. Please wait 15 minutes.'
    } else if (err.message?.includes('Invalid login credentials')) {
      userMessage = 'Incorrect email or password.'
    } else if (err.message?.includes('User already registered')) {
      userMessage = 'Email already in use.'
    } else if (err.message?.includes('Password should be at least 6 characters')) {
      userMessage = 'Password must be at least 6 characters.'
    } else if (err.message?.includes('Database error')) {
      userMessage = 'Server error. Try again later.'
    }
    error.value = userMessage
  }
}
</script>