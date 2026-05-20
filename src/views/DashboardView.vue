<template>
  <div id="app-root" style="display: flex; height: 100vh; overflow: hidden;">
    <Sidebar
      :projects="projects"
      :selectedId="selectedProjectId"
      :taskCounts="taskCounts"
      @newProject="openNewProjectModal"
      @selectProject="selectProject"
      @openProfile="openProfile"
      @openConsole="openConsole"
      @toggleTheme="toggleTheme"
      @setBackground="setBackground"
    />
    <main class="main-area" style="flex:1; display: flex; flex-direction: column; overflow: hidden;">
      <div v-if="authStore.loading" class="welcome-screen">
        <i class="fa fa-spinner fa-spin"></i>
        <p>Loading...</p>
      </div>
      <div v-else-if="!selectedProjectId" class="welcome-screen">
        <i class="fa fa-rocket w-icon"></i>
        <h2>Welcome to Tacklo AI</h2>
        <p>Select a project from the sidebar or create a new one.</p>
      </div>
      <template v-else>
        <MainHeader
          :projectName="currentProject?.name"
          :role="currentRole"
          :canEdit="canEdit"
          @addMember="openAddMember"
          @newTaskManual="openNewTaskModal"
        />
        <div class="main-content" style="flex:1; overflow-y: auto; padding: 20px;">
          <!-- Priority Board reemplaza al calendario -->
          <PriorityBoard
            :tasks="tasks"
            :canEdit="canEdit"
            :getAssigneeName="getAssigneeName"
            :canMarkDone="canMarkDone"
            @addTask="openNewTaskModal"
            @markDone="markDone"
            @editTask="editTask"
            @deleteTask="deleteTask"
            @moveTask="moveTask"
          />
        </div>
      </template>
    </main>

    <ProjectModal :visible="showProjectModal" @close="showProjectModal=false" @submit="createProject" />
    <TaskFormModal :visible="showTaskModal" :task="editingTask" :members="memberDetails" @close="showTaskModal=false" @submit="saveTask" />
    <ProfileModal :visible="showProfileModal" :user="authStore.user" @close="showProfileModal=false" @logout="handleLogout" @donate="handleDonate" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useAuthStore } from '../stores/authStore'
import { useProjectStore } from '../stores/projectStore'
import { useTaskStore } from '../stores/taskStore'
import { useThemeStore } from '../stores/themeStore'
import Sidebar from '../components/Sidebar.vue'
import MainHeader from '../components/MainHeader.vue'
import PriorityBoard from '../components/PriorityBoard.vue'
import ProjectModal from '../components/ProjectModal.vue'
import TaskFormModal from '../components/TaskFormModal.vue'
import ProfileModal from '../components/ProfileModal.vue'
import { showToast } from '../utils/helpers'

const authStore = useAuthStore()
const projectStore = useProjectStore()
const taskStore = useTaskStore()
const themeStore = useThemeStore()

const projects = computed(() => projectStore.projects)
const selectedProjectId = computed(() => projectStore.selectedProjectId)
const currentProject = computed(() => projectStore.currentProject)
const tasks = computed(() => taskStore.tasks)

const currentRole = computed(() => {
  if (!currentProject.value) return ''
  const member = currentProject.value.members?.find(m => m.user_id === authStore.user?.id)
  return member?.role || ''
})
const canEdit = computed(() => currentRole.value === 'owner' || currentRole.value === 'co-owner')
const isOwner = computed(() => currentRole.value === 'owner')
const taskCounts = computed(() => {
  const counts = {}
  for (const p of projects.value) {
    counts[p.id] = taskStore.tasksByProject[p.id]?.length || 0
  }
  return counts
})
const memberDetails = ref([])

// Modals
const showProjectModal = ref(false)
const showTaskModal = ref(false)
const showProfileModal = ref(false)
const editingTask = ref(null)

// Funciones del tablero de prioridades
function getAssigneeName(uid) {
  const member = memberDetails.value.find(m => m.uid === uid)
  return member?.username || uid || 'Unassigned'
}
function canMarkDone(task) {
  if (task.status === 'done') return false
  if (canEdit.value) return true
  return task.assigned_to === authStore.user?.id
}

async function moveTask(taskId, newPriority) {
  await taskStore.updateTask(taskId, { priority: newPriority })
  showToast(`Task moved to priority ${newPriority}`)
  await taskStore.fetchTasksForProject(selectedProjectId.value)
}

// Acciones del proyecto
function openNewProjectModal() { showProjectModal.value = true }
async function createProject(name) {
  await projectStore.createProject(name)
  showToast('Project created')
}
function selectProject(id) { projectStore.selectProject(id) }

// Tareas
function openNewTaskModal() { editingTask.value = null; showTaskModal.value = true }
function openNewTaskModalWithDate(date) { 
  editingTask.value = null
  showTaskModal.value = true
}
function editTask(task) { editingTask.value = task; showTaskModal.value = true }
async function saveTask(taskData) {
  if (editingTask.value) {
    await taskStore.updateTask(editingTask.value.id, taskData)
    showToast('Task updated')
  } else {
    await taskStore.createTask({ ...taskData, project_id: selectedProjectId.value })
    showToast('Task created')
  }
  showTaskModal.value = false
  await taskStore.fetchTasksForProject(selectedProjectId.value)
}
async function markDone(id) {
  await taskStore.updateTask(id, { status: 'done' })
  showToast('Task completed')
  await taskStore.fetchTasksForProject(selectedProjectId.value)
}
async function deleteTask(id) {
  if (confirm('Delete this task permanently?')) {
    await taskStore.deleteTask(id)
    showToast('Task deleted')
    await taskStore.fetchTasksForProject(selectedProjectId.value)
  }
}

// Miembros
async function loadMembers() {
  if (!selectedProjectId.value) return
  try {
    const members = await projectStore.getMembers(selectedProjectId.value)
    memberDetails.value = members
  } catch (err) {
    console.error('Error loading members:', err)
    memberDetails.value = []
  }
}
function openAddMember() { showToast('Add member feature coming soon', 'info') }
function openMemberManagement() { showToast('Member management coming soon', 'info') }
async function removeMember(uid) {
  if (confirm('Remove this member?')) {
    try {
      await projectStore.removeMember(selectedProjectId.value, uid)
      await loadMembers()
      showToast('Member removed')
    } catch (err) {
      showToast(err.message, 'error')
    }
  }
}

// Perfil y temas
function openProfile() { showProfileModal.value = true }
function handleLogout() { showProfileModal.value = false }
function handleDonate() {
  // Cambia por tu enlace real de PayPal
  window.open('https://www.paypal.me/tuusuario', '_blank')
}
function toggleTheme() { themeStore.toggleTheme() }
function setBackground() {
  const url = prompt('Enter image URL (https://...):')
  if (url) themeStore.setBackgroundImage(url)
}
function openConsole() {
  window.dispatchEvent(new KeyboardEvent('keydown', { ctrlKey: true, key: 'k' }))
}

// Watch y mounted
watch(selectedProjectId, async () => {
  if (selectedProjectId.value) {
    await taskStore.fetchTasksForProject(selectedProjectId.value)
    await loadMembers()
  }
})
onMounted(async () => {
  if (authStore.user) {
    await projectStore.fetchProjects()
  }
})
</script>

<style scoped>
.main-content {
  background: transparent;
}
</style>