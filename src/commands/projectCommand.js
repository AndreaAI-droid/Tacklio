// src/commands/projectCommand.js
export async function projectCommand(args, context) {
  const { projectStore, userId, toast } = context
  if (args.length < 2) return { error: 'Usage: /project <action> <name>' }
  const action = args[0]
  const name = args.slice(1).join(' ')
  const projects = projectStore.projects
  const project = projects.find(p => p.name === name && p.owner_id === userId)

  if (action === 'create') {
    await projectStore.createProject(name)
    return { text: `✅ Project "${name}" created.` }
  }
  if (action === 'delete') {
    if (!project) return { error: 'Project not found or you are not owner.' }
    if (confirm(`Delete project "${name}" permanently?`)) {
      await projectStore.deleteProject(project.id)
      return { text: `🗑 Project "${name}" deleted.` }
    }
    return { text: 'Deletion cancelled.' }
  }
  if (action === 'archive') {
    const p = projects.find(p => p.name === name && (p.owner_id === userId || projectStore.currentProject?.members?.some(m => m.user_id === userId && m.role === 'co-owner')))
    if (!p) return { error: 'Project not found or no permission.' }
    await projectStore.archiveProject(p.id)
    return { text: `📦 Project "${name}" archived.` }
  }
  if (action === 'reactivate') {
    const p = projects.find(p => p.name === name && p.status === 'archived')
    if (!p) return { error: 'Archived project not found.' }
    await projectStore.reactivateProject(p.id)
    return { text: `🔄 Project "${name}" reactivated.` }
  }
  
  if (action === 'rename') {
    const newName = args.slice(1).join(' ')
    if (!newName) return { error: 'Usage: /project rename <new name>' }
    const project = context.projectStore.currentProject
    if (!project) return { error: 'No project selected.' }
    const canEdit = context.projectStore.currentProject?.members?.find(m => m.user_id === context.userId)?.role !== 'member'
    if (!canEdit) return { error: 'Only owner or co-owner can rename.' }
    await context.supabase.from('projects').update({ name: newName }).eq('id', project.id)
    await context.projectStore.fetchProjects()
    return { text: `Project renamed to "${newName}".` }
  }

  if (action === 'members') {
    const project = context.projectStore.currentProject
    if (!project) return { error: 'No project selected.' }
    const members = await context.projectStore.getMembers(project.id)
    const list = members.map(m => `${m.username} (${m.role})`).join('\n')
    return { text: `Members of ${project.name}:\n${list || 'None'}` }
  }

  if (action === 'stats') {
    const project = context.projectStore.currentProject
    if (!project) return { error: 'No project selected.' }
    const tasks = context.taskStore.tasks
    const total = tasks.length
    const done = tasks.filter(t => t.status === 'done').length
    const pending = total - done
    const byPriority = {}
    for (let p = 1; p <= 7; p++) {
      byPriority[p] = tasks.filter(t => (t.priority || 4) === p && t.status !== 'done').length
    }
    const priorityLabels = {1:'CRÍTICO',2:'ALTO',3:'MEDIO',4:'BAJO',5:'MUY BAJO',6:'TRIVIAL',7:'SIMPLE'}
    let priorityText = ''
    for (let p = 1; p <= 7; p++) {
      if (byPriority[p] > 0) priorityText += `\n  ${priorityLabels[p]}: ${byPriority[p]}`
    }
    return { text: `📊 Project stats for ${project.name}:\nTotal tasks: ${total}\nPending: ${pending}\nDone: ${done}\nPending by priority:${priorityText || ' none'}` }
  }

  return { error: 'Invalid project action.' }
}