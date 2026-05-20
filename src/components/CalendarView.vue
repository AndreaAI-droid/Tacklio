<template>
  <div class="calendar-wrapper">
    <div class="calendar-header">
      <div class="calendar-title">{{ title }}</div>
      <div class="calendar-nav">
        <button @click="navigate(-1)"><i class="fa fa-chevron-left"></i></button>
        <button @click="navigate(1)"><i class="fa fa-chevron-right"></i></button>
      </div>
      <div class="calendar-view-buttons">
        <button v-for="v in views" :key="v" @click="setView(v)" :class="{ active: currentView === v }">
          {{ v.charAt(0).toUpperCase() + v.slice(1) }}
        </button>
      </div>
    </div>

    <div id="calendar-grid-container">
      <!-- Año -->
      <div v-if="currentView === 'year'" class="calendar-grid calendar-year-view">
        <div v-for="(month, idx) in monthNames" :key="idx" class="calendar-month-item" @click="goToMonth(idx)">
          {{ month }}
        </div>
      </div>

      <!-- Mes -->
      <div v-else-if="currentView === 'month'" class="calendar-grid">
        <div v-for="d in weekDays" :key="d" class="calendar-weekday">{{ d }}</div>
        <div v-for="(day, idx) in monthDays" :key="idx"
             class="calendar-day"
             :class="{ 'has-task': day && dayHasTask(day), 'today': day && isToday(day) }"
             @click="day && onDayClick(day)">
          {{ day ? day.getDate() : '' }}
        </div>
      </div>

      <!-- Semana -->
      <div v-else-if="currentView === 'week'" class="calendar-grid">
        <div v-for="(day, idx) in weekDaysRange" :key="idx" class="calendar-day" @click="goToDay(day)">
          <strong>{{ day.toDateString() }}</strong>
        </div>
      </div>

      <!-- Día -->
      <div v-else-if="currentView === 'day'" class="calendar-day-detail">
        <h3>Tasks for {{ currentDate.toDateString() }}</h3>
        <div v-for="task in tasksForDay" :key="task.id" class="task-card" style="margin-bottom:8px">
          <div><strong>{{ task.title }}</strong></div>
          <div class="task-meta">Due: {{ task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No date' }}</div>
          <div class="task-meta">Status: {{ task.status === 'done' ? '✅ Done' : '⏳ Pending' }}</div>
        </div>
        <button class="btn-primary" @click="$emit('addTask', currentDate)">Add Task</button>
      </div>

      <!-- Tareas (todas) -->
      <div v-else-if="currentView === 'tasks'" class="calendar-tasks-list">
        <h3>All Tasks</h3>
        <div v-if="allTasks.length === 0" class="empty-state">No tasks yet.</div>
        <div v-for="task in allTasks" :key="task.id" class="task-card" style="margin-bottom:12px">
          <div><strong>{{ task.title }}</strong></div>
          <div class="task-meta">Due: {{ task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No date' }}</div>
          <div class="task-meta">Status: {{ task.status === 'done' ? '✅ Done' : '⏳ Pending' }}</div>
        </div>
      </div>
    </div>

    <div class="calendar-quick-jump">
      <input type="date" v-model="jumpDate" />
      <button class="btn-secondary" @click="jumpToDate">Go to date</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { getWeeksOfMonth, getMonthNames, getWeekDays, getTasksForDate, getAllTasksForProject } from '../services/calendarService'

const props = defineProps({
  projectId: String
})
const emit = defineEmits(['addTask'])

const currentView = ref('month')
const currentDate = ref(new Date())
const jumpDate = ref('')
const monthNames = getMonthNames()
const weekDays = getWeekDays()
const views = ['year', 'month', 'week', 'day', 'tasks']

const title = computed(() => {
  if (currentView.value === 'year') return currentDate.value.getFullYear()
  if (currentView.value === 'month') return `${monthNames[currentDate.value.getMonth()]} ${currentDate.value.getFullYear()}`
  if (currentView.value === 'week') return `Week of ${startOfWeek.value.toDateString()}`
  if (currentView.value === 'day') return currentDate.value.toDateString()
  if (currentView.value === 'tasks') return 'All Tasks'
  return ''
})

const startOfWeek = computed(() => {
  const d = new Date(currentDate.value)
  const day = d.getDay() === 0 ? 6 : d.getDay() - 1
  d.setDate(d.getDate() - day)
  return d
})

const monthDays = computed(() => {
  const weeks = getWeeksOfMonth(currentDate.value.getFullYear(), currentDate.value.getMonth())
  return weeks.flat() || []
})

const weekDaysRange = computed(() => {
  const days = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek.value)
    d.setDate(startOfWeek.value.getDate() + i)
    days.push(d)
  }
  return days
})

const tasksForDay = ref([])
const allTasks = ref([])
const taskCache = new Map()

async function dayHasTask(day) {
  if (!props.projectId || !day) return false
  const key = day.toDateString()
  if (taskCache.has(key)) return taskCache.get(key)
  const tasks = await getTasksForDate(props.projectId, day)
  const has = tasks.length > 0
  taskCache.set(key, has)
  return has
}

function isToday(day) {
  if (!day) return false
  const today = new Date()
  return day.toDateString() === today.toDateString()
}

async function refreshTasksForDay() {
  if (props.projectId && currentView.value === 'day') {
    tasksForDay.value = await getTasksForDate(props.projectId, currentDate.value)
  }
}

async function refreshAllTasks() {
  if (props.projectId && currentView.value === 'tasks') {
    allTasks.value = await getAllTasksForProject(props.projectId)
  }
}

function navigate(delta) {
  if (currentView.value === 'year') {
    currentDate.value.setFullYear(currentDate.value.getFullYear() + delta)
    currentDate.value = new Date(currentDate.value)
  } else if (currentView.value === 'month') {
    currentDate.value.setMonth(currentDate.value.getMonth() + delta)
    currentDate.value = new Date(currentDate.value)
  } else if (currentView.value === 'week') {
    currentDate.value.setDate(currentDate.value.getDate() + delta * 7)
    currentDate.value = new Date(currentDate.value)
  } else if (currentView.value === 'day') {
    currentDate.value.setDate(currentDate.value.getDate() + delta)
    currentDate.value = new Date(currentDate.value)
    refreshTasksForDay()
  } else if (currentView.value === 'tasks') {
    refreshAllTasks()
  }
  // Al navegar en mes/año, limpiar caché de días para forzar recálculo
  taskCache.clear()
}

function setView(view) {
  currentView.value = view
  if (view === 'day') refreshTasksForDay()
  if (view === 'tasks') refreshAllTasks()
}

function goToMonth(idx) {
  currentDate.value = new Date(currentDate.value.getFullYear(), idx, 1)
  currentView.value = 'month'
  taskCache.clear()
}

function goToDay(day) {
  currentDate.value = day
  currentView.value = 'day'
  refreshTasksForDay()
}

function onDayClick(day) {
  emit('addTask', day)
}

function jumpToDate() {
  if (jumpDate.value) {
    currentDate.value = new Date(jumpDate.value)
    if (currentView.value === 'day') refreshTasksForDay()
    taskCache.clear()
  }
}

// Observar cambios en projectId y refrescar
watch(() => props.projectId, async () => {
  taskCache.clear()
  if (currentView.value === 'day') await refreshTasksForDay()
  if (currentView.value === 'tasks') await refreshAllTasks()
})

// Observar cambios de fecha (para actualizar si la tarea se modificó externamente)
watch(currentDate, () => {
  if (currentView.value === 'day') refreshTasksForDay()
})
</script>

<style scoped>
.calendar-year-view .calendar-grid {
  grid-template-columns: repeat(4, 1fr);
}
.calendar-tasks-list {
  padding: 16px;
  max-height: 500px;
  overflow-y: auto;
}
.task-meta {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 4px;
}
</style>