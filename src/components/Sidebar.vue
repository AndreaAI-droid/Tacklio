<template>
  <nav class="sidebar">
    <div class="sidebar-logo">
      <div class="logo-text">Tacklo AI</div>
      <div class="logo-sub">by YisoTechnologies</div>
    </div>
    <div class="sidebar-section">
      <div class="sidebar-section-label">Projects</div>
      <div class="sidebar-new-project" @click="$emit('newProject')">
        <i class="fa fa-plus"></i> New Project
      </div>
      <div class="project-list">
        <div v-for="proj in projects" :key="proj.id"
             class="project-item" :class="{ active: selectedId === proj.id }"
             @click="$emit('selectProject', proj.id)">
          <span class="project-item-name">{{ proj.name }}</span>
          <span class="project-badge">{{ taskCounts[proj.id] || 0 }}</span>
        </div>
        <div v-if="projects.length === 0" class="empty-projects">
          No projects yet.
        </div>
      </div>
    </div>
    <div class="sidebar-bottom">
      <!-- Tema -->
      <button class="sidebar-btn" @click="$emit('toggleTheme')">
        <i class="fa" :class="isDark ? 'fa-sun' : 'fa-moon'"></i>
        {{ isDark ? 'Light Mode' : 'Dark Mode' }}
      </button>
      <!-- Fondo -->
      <button class="sidebar-btn" @click="$emit('setBackground')">
        <i class="fa fa-image"></i> Set Background
      </button>
      <!-- Mi cuenta -->
      <button class="sidebar-btn" @click="$emit('openProfile')">
        <i class="fa fa-user"></i> My Account
      </button>
      <!-- Consola -->
      <button class="sidebar-btn" @click="$emit('openConsole')">
        <i class="fa fa-terminal"></i> Console (Ctrl+K)
      </button>
    </div>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useThemeStore } from '../stores/themeStore'

const themeStore = useThemeStore()
const isDark = computed(() => themeStore.isDark)

defineProps({
  projects: Array,
  selectedId: String,
  taskCounts: Object
})
defineEmits(['newProject', 'selectProject', 'openProfile', 'openConsole', 'toggleTheme', 'setBackground'])
</script>

<style scoped>
.empty-projects {
  padding: 12px;
  color: var(--text-muted);
  font-size: 12px;
  text-align: center;
}
</style>