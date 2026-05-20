export async function boardPriorityCommand(args, context) {
  const priority = parseInt(args[0])
  if (isNaN(priority) || priority < 1 || priority > 7) return { error: 'Usage: /board priority <1-7>' }
  if (context.onBoardFilter) {
    context.onBoardFilter(priority)
    return { text: `Filtering board to priority ${priority}.` }
  } else {
    return { text: `Board filtering not supported in this context.` }
  }
}