import { supabase } from './supabaseClient'

export const taskService = {
  async getByProject(projectId) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('project_id', projectId)
    if (error) throw error
    return data || []
  },

  async create(task) {
    let dueDate = task.due_date || null
    if (dueDate && dueDate.includes('T')) dueDate = dueDate.split('T')[0]

    const { data, error } = await supabase
      .from('tasks')
      .insert({
        project_id: task.project_id,
        title: task.title,
        description: task.description || '',
        due_date: dueDate,
        assigned_to: task.assigned_to || null,
        priority: task.priority ?? 4,
        status: 'pending'
      })
      .select()
      .single()

    if (error) throw error
    if (task.subtasks?.length) {
      for (const st of task.subtasks) {
        await supabase.from('subtasks').insert({ task_id: data.id, text: st.text })
      }
    }
    return data
  },

  async update(id, updates) {
    if (updates.due_date && updates.due_date.includes('T')) updates.due_date = updates.due_date.split('T')[0]
    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async delete(id) {
    await supabase.from('tasks').delete().eq('id', id)
  }
}