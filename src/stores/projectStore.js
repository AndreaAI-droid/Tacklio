import { defineStore } from 'pinia'
import { projectService } from '../services/projectService'

export const useProjectStore = defineStore('project', {
  state: () => ({
    projects: [],
    selectedProjectId: null
  }),
  getters: {
    currentProject: (state) => state.projects.find(p => p.id === state.selectedProjectId)
  },
  actions: {
    async fetchProjects() {
      this.projects = await projectService.getForUser()
    },
    async createProject(name) {
      const proj = await projectService.create(name)
      this.projects.push(proj)
      this.selectedProjectId = proj.id
    },
    async selectProject(id) {
      this.selectedProjectId = id
    },
    async addMember(projectId, email, role) {
      await projectService.addMember(projectId, email, role)
      await this.fetchProjects() // recargar para actualizar miembros
    },
    async removeMember(projectId, userId) {
      await projectService.removeMember(projectId, userId)
      await this.fetchProjects()
    },
    async getMembers(projectId) {
      return await projectService.getMembers(projectId)
    }
  }
})