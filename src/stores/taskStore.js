import { defineStore } from 'pinia'
import { taskService } from '../services/taskService'

export const useTaskStore = defineStore('task', {
  state: () => ({ tasks: [] }),
  getters: {
    tasksByProject: (state) => {
      const map = {}
      for (const t of state.tasks) {
        if (!map[t.project_id]) map[t.project_id] = []
        map[t.project_id].push(t)
      }
      return map
    }
  },
  actions: {
    async fetchTasksForProject(projectId) {
      this.tasks = await taskService.getByProject(projectId)
    },
    async createTask(task) {
      const newTask = await taskService.create(task)
      this.tasks.push(newTask)
    },
    async updateTask(id, updates) {
      const updated = await taskService.update(id, updates)
      const idx = this.tasks.findIndex(t => t.id === id)
      if (idx !== -1) this.tasks[idx] = updated
    },
    async deleteTask(id) {
      await taskService.delete(id)
      this.tasks = this.tasks.filter(t => t.id !== id)
    }
  }
})