import { supabase } from './supabaseClient'
import { useAuthStore } from '../stores/authStore'

export const projectService = {
  async getForUser() {
    const authStore = useAuthStore()
    const userId = authStore.user?.id
    if (!userId) return []

    const { data, error } = await supabase
      .from('project_members')
      .select('project_id, role, projects(*)')
      .eq('user_id', userId)

    if (error) {
      console.error('Error fetching projects:', error)
      return []
    }
    return data.map(pm => ({ ...pm.projects, role: pm.role }))
  },

  async create(name) {
    const authStore = useAuthStore()
    const userId = authStore.user?.id
    if (!userId) throw new Error('User not authenticated')

    const { data: project, error } = await supabase
      .from('projects')
      .insert({ name, owner_id: userId })
      .select()
      .single()

    if (error) throw error

    await supabase
      .from('project_members')
      .insert({ project_id: project.id, user_id: userId, role: 'owner' })

    return project
  },

  async addMember(projectId, username, role) {
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username)
      .maybeSingle()

    if (profileError || !profile) throw new Error('User not found with that username')

    await supabase
      .from('project_members')
      .insert({ project_id: projectId, user_id: profile.id, role })
  },

  async removeMember(projectId, userId) {
    // Verificar que no sea owner
    const { data: member, error: fetchError } = await supabase
      .from('project_members')
      .select('role')
      .eq('project_id', projectId)
      .eq('user_id', userId)
      .single()

    if (fetchError) throw new Error('Member not found')
    if (member.role === 'owner') throw new Error('Cannot remove the project owner')

    const { error } = await supabase
      .from('project_members')
      .delete()
      .match({ project_id: projectId, user_id: userId })
    if (error) throw error
  },

  // ⚠️ Versión SEGURA y SIN JOIN problemático
  async getMembers(projectId) {
    // 1. Obtener user_id y role de los miembros
    const { data: members, error: membersError } = await supabase
      .from('project_members')
      .select('user_id, role')
      .eq('project_id', projectId)

    if (membersError) return []
    if (members.length === 0) return []

    // 2. Obtener usernames de profiles usando los user_id obtenidos
    const userIds = members.map(m => m.user_id)
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, username')
      .in('id', userIds)

    if (profilesError) {
      // Fallback: mostrar solo el id parcial
      return members.map(m => ({ uid: m.user_id, role: m.role, username: m.user_id.slice(0,8) }))
    }

    // Combinar
    return members.map(m => ({
      uid: m.user_id,
      role: m.role,
      username: profiles.find(p => p.id === m.user_id)?.username || m.user_id.slice(0,8)
    }))
  }
}