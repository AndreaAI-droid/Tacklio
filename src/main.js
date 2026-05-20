import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/authStore'

// Estilos CSS (asegúrate de que las rutas sean correctas)
import './assets/css/light.css'
import './assets/css/main.css'
import './assets/css/components/modal.css'
import './assets/css/components/task-card.css'
import './assets/css/components/calendar.css'

const pinia = createPinia()
const app = createApp(App)

app.use(pinia)
app.use(router)

// Inicialización asíncrona antes de montar
;(async () => {
  const authStore = useAuthStore()
  await authStore.init()
  app.mount('#app')
})()