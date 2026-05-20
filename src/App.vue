<template>
  <div id="app">
    <router-view />
    <ConsoleModal ref="consoleModal" />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useThemeStore } from './stores/themeStore'
import ConsoleModal from './components/ConsoleModal.vue'

const themeStore = useThemeStore()
const consoleModal = ref(null)

onMounted(() => {
  // Aplicar tema guardado
  themeStore.applyTheme()
  themeStore.applyBackground()

  // Atajo global para abrir consola (Ctrl+K)
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault()
      consoleModal.value?.open()
    }
  })
})
</script>

<style>
/* Asegurar que el fondo se herede al body */
body {
  transition: background 0.3s, background-image 0.3s;
}
</style>