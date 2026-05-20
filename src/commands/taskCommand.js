// src/commands/taskCommand.js
export async function taskCommand(args, context) {
  const { taskStore, projectStore, selectedProjectId, userId, toast } = context
  if (args.length < 2) return { error: 'Usage: /task <action> ...' }
  const action = args[0]

  if (action === 'add') {
    let title = '', description = '', dueDate = '', assignedTo = '', priority = 4
    for (let i = 1; i < args.length; i++) {
      if (args[i] === '-d' && args[i+1]) { description = args[++i]; continue }
      if (args[i] === '-due' && args[i+1]) { dueDate = args[++i]; continue }
      if (args[i] === '-a' && args[i+1]) { assignedTo = args[++i]; continue }
      if (args[i] === '-p' && args[i+1]) {
        priority = parseInt(args[++i])
        if (isNaN(priority) || priority < 1 || priority > 7) priority = 4
        continue
      }
      if (!title) title = args[i]
      else title += ' ' + args[i]
    }
    // ... luego al crear tarea incluir priority
    const newTask = await taskStore.createTask({
      project_id: selectedProjectId,
      title,
      description,
      due_date: dueDate,
      assigned_to: assigneeId,
      priority: priority
    })
  }
  if (action === 'complete') {
    const taskId = args[1]
    const task = taskStore.tasks.find(t => t.id === taskId)
    if (!task) return { error: 'Task not found.' }
    const project = projectStore.currentProject
    const isAssignee = task.assigned_to === userId
    const canEdit = project?.members?.find(m => m.user_id === userId)?.role !== 'member'
    if (!canEdit && !isAssignee) return { error: 'Permission denied.' }
    if (confirm(`Mark task "${task.title}" as done?`)) {
      await taskStore.updateTask(taskId, { status: 'done' })
      return { text: `✅ Task "${task.title}" completed.` }
    }
    return { text: 'Cancelled.' }
  }

  if (action === 'delete') {
    const taskId = args[1]
    const task = taskStore.tasks.find(t => t.id === taskId)
    if (!task) return { error: 'Task not found.' }
    const project = projectStore.currentProject
    const canEdit = project?.members?.find(m => m.user_id === userId)?.role !== 'member'
    if (!canEdit) return { error: 'Only owners/co-owners can delete tasks.' }
    if (confirm(`Delete task "${task.title}" permanently?`)) {
      await taskStore.deleteTask(taskId)
      return { text: `🗑 Task "${task.title}" deleted.` }
    }
    return { text: 'Cancelled.' }
  }

  if (action === 'subtask' && args[1] === 'add') {
    const taskId = args[2]
    const subtaskText = args.slice(3).join(' ')
    if (!taskId || !subtaskText) return { error: 'Usage: /task subtask add <taskId> <text>' }
    const task = taskStore.tasks.find(t => t.id === taskId)
    if (!task) return { error: 'Task not found.' }
    // Añadir subtarea (debes implementar addSubtask en taskStore)
    await taskStore.addSubtask(taskId, subtaskText)
    return { text: `📝 Subtask added to "${task.title}".` }
  }
  
  if (action === 'list') {
    const filter = args[1] || 'pending'
    const tasks = context.taskStore.tasks
    let filtered = tasks
    if (filter === 'pending') filtered = tasks.filter(t => t.status !== 'done')
    else if (filter === 'done') filtered = tasks.filter(t => t.status === 'done')
    const lines = filtered.map(t => `${t.id.slice(0,8)}... | ${t.title} | ${t.status === 'done' ? '✓' : '○'} | priority ${t.priority || 4}`)
    return { text: `Tasks (${filter}):\n${lines.join('\n') || 'None'}` }
  }

  if (action === 'priority') {
    const taskId = args[1]
    const newPriority = parseInt(args[2])
    if (!taskId || isNaN(newPriority) || newPriority < 1 || newPriority > 7) return { error: 'Usage: /task priority <taskId> <1-7>' }
    const task = context.taskStore.tasks.find(t => t.id === taskId)
    if (!task) return { error: 'Task not found.' }
    await context.taskStore.updateTask(taskId, { priority: newPriority })
    await context.taskStore.fetchTasksForProject(context.selectedProjectId)
    return { text: `Priority of task "${task.title}" changed to ${newPriority}.` }
  }

  if (action === 'assign') {
    const taskId = args[1]
    const assigneeRef = args[2]
    if (!taskId || !assigneeRef) return { error: 'Usage: /task assign <taskId> @username' }
    const username = assigneeRef.startsWith('@') ? assigneeRef.slice(1) : assigneeRef
    const { data: profile } = await context.supabase.from('profiles').select('user_id').eq('username', username).maybeSingle()
    if (!profile) return { error: `User "${username}" not found.` }
    const task = context.taskStore.tasks.find(t => t.id === taskId)
    if (!task) return { error: 'Task not found.' }
    await context.taskStore.updateTask(taskId, { assigned_to: profile.user_id })
    await context.taskStore.fetchTasksForProject(context.selectedProjectId)
    return { text: `Task "${task.title}" assigned to ${username}.` }
  }
  return { error: 'Invalid task action.' }
}