import { defineStore } from 'pinia'

export const useThemeStore = defineStore('theme', {
  state: () => ({
    isDark: localStorage.getItem('theme') === 'dark',
    backgroundImage: localStorage.getItem('bgImage') || ''
  }),
  actions: {
    toggleTheme() {
      this.isDark = !this.isDark
      localStorage.setItem('theme', this.isDark ? 'dark' : 'light')
      this.applyTheme()
    },
    setBackgroundImage(url) {
      this.backgroundImage = url
      localStorage.setItem('bgImage', url)
      this.applyBackground()
    },
    applyTheme() {
      if (this.isDark) {
        document.body.classList.add('dark-mode')
        // también puedes cargar un CSS específico
      } else {
        document.body.classList.remove('dark-mode')
      }
    },
    applyBackground() {
      if (this.backgroundImage) {
        document.body.style.backgroundImage = `url(${this.backgroundImage})`
        document.body.style.backgroundSize = 'cover'
        document.body.style.backgroundPosition = 'center'
      } else {
        document.body.style.backgroundImage = ''
      }
    }
  }
})