// src/commands/CommandRegistry.js
import { userCommand } from './userCommand'
import { boardPriorityCommand } from './boardPriorityCommand'
import { helpCommand } from './helpCommand'
import { projectCommand } from './projectCommand'
import { taskCommand } from './taskCommand'
import { memberCommand } from './memberCommand'
import { calendarCommand } from './calendarCommand'
import { exportCommand } from './exportCommand'

const commands = new Map()

commands.set('user', userCommand)
commands.set('board', boardPriorityCommand)
commands.set('help', helpCommand)
commands.set('project', projectCommand)
commands.set('task', taskCommand)
commands.set('member', memberCommand)
commands.set('calendar', calendarCommand)
commands.set('export', exportCommand)

export async function executeCommand(cmd, args, context) {
  const handler = commands.get(cmd)
  if (!handler) {
    return { error: `Unknown command: ${cmd}. Type /help` }
  }
  return handler(args, context)
}