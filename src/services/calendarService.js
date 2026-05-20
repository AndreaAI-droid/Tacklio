import { supabase } from './supabaseClient'

export function getMonthDays(year, month) {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const days = []
  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push(new Date(year, month, d))
  }
  return days
}

export function getWeeksOfMonth(year, month) {
  const weeks = []
  let currentWeek = []
  const days = getMonthDays(year, month)
  const firstWeekday = days[0].getDay()
  let offset = firstWeekday === 0 ? 6 : firstWeekday - 1
  for (let i = 0; i < offset; i++) currentWeek.push(null)
  days.forEach(day => {
    currentWeek.push(day)
    if (currentWeek.length === 7) {
      weeks.push(currentWeek)
      currentWeek = []
    }
  })
  if (currentWeek.length) {
    while (currentWeek.length < 7) currentWeek.push(null)
    weeks.push(currentWeek)
  }
  return weeks
}

export async function getTasksForDate(projectId, date) {
  if (!projectId) return []
  // Ajustar al inicio y fin del día en UTC para evitar desfases
  const start = new Date(date)
  start.setUTCHours(0, 0, 0, 0)
  const end = new Date(date)
  end.setUTCHours(23, 59, 59, 999)

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('project_id', projectId)
    .gte('due_date', start.toISOString())
    .lte('due_date', end.toISOString())

  if (error) return []
  return data
}

export async function getAllTasksForProject(projectId) {
  if (!projectId) return []
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('project_id', projectId)
    .order('due_date', { ascending: true })
  if (error) return []
  return data
}

export function getMonthNames() {
  return ['January', 'February', 'March', 'April', 'May', 'June',
          'July', 'August', 'September', 'October', 'November', 'December']
}

export function getWeekDays() {
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
}