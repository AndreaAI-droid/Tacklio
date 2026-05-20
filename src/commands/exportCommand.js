// src/commands/exportCommand.js
export async function exportCommand(args, context) {
  const { projectStore, taskStore, userId } = context
  const projects = projectStore.projects
  const tasks = taskStore.tasks
  const exportData = {
    user: { id: userId },
    projects: projects.map(p => ({ ...p, members: p.members })), // simplificado
    tasks,
    exportDate: new Date().toISOString()
  }
  const jsonStr = JSON.stringify(exportData, null, 2)
  const blob = new Blob([jsonStr], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `tacklo-export-${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
  return { text: '📦 All your data has been exported as JSON file.' }
}