// src/commands/memberCommand.js
export async function memberCommand(args, context) {
  const { projectStore, selectedProjectId, userId, toast } = context
  if (args.length < 4) return { error: 'Usage: /member add|remove ...' }
  const action = args[0]
  const identifier = args[1]
  const direction = args[2]
  const projectName = args.slice(3).join(' ')
  const project = projectStore.projects.find(p => p.name === projectName && p.members?.some(m => m.user_id === userId))
  if (!project) return { error: `Project "${projectName}" not found or you are not a member.` }
  const currentUserId = userId

  if (action === 'add') {
    const role = args[args.length-1] === 'co-owner' ? 'co-owner' : 'member'
    try {
      await projectStore.addMember(project.id, identifier, role)
      return { text: `👥 ${identifier} added as ${role}.` }
    } catch (err) {
      return { error: err.message }
    }
  }
  if (action === 'remove') {
    // Verificar permisos: solo owner/co-owner
    const currentRole = project.members?.find(m => m.user_id === currentUserId)?.role
    if (currentRole !== 'owner' && currentRole !== 'co-owner') return { error: 'Only owners/co-owners can remove members.' }
    // Buscar usuario por email/username
    // Simplificado: asumimos que identifier es el uid o email
    if (confirm(`Remove ${identifier} from project?`)) {
      await projectStore.removeMember(project.id, identifier)
      return { text: `👋 ${identifier} removed.` }
    }
    return { text: 'Cancelled.' }
  }
  return { error: 'Invalid member action.' }
}