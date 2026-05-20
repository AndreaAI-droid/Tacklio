// src/commands/calendarCommand.js
export async function calendarCommand(args, context) {
  const action = args[0]
  const param = args[1]
  // Emitimos eventos a través de un eventBus o directamente a través del contexto.
  // Como no tenemos eventBus, usamos una función callback en context.
  if (action === 'view') {
    if (context.onCalendarViewChange) {
      context.onCalendarViewChange({ view: param, date: param === 'year' ? new Date().getFullYear() : param })
    }
    return { text: `📅 Switching to ${param} view...` }
  }
  if (action === 'goto') {
    if (context.onCalendarGoToDate) {
      context.onCalendarGoToDate({ date: param })
    }
    return { text: `📅 Jumping to ${param}` }
  }
  return { error: 'Usage: /calendar view [year|month|week|day] or /calendar goto YYYY-MM-DD' }
}