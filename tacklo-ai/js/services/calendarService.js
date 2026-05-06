// js/services/calendarService.js
import TaskService from './taskService.js';

export function getMonthDays(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const days = [];
  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push(new Date(year, month, d));
  }
  return days;
}

export function getWeeksOfMonth(year, month) {
  const weeks = [];
  let currentWeek = [];
  const days = getMonthDays(year, month);
  const firstWeekday = days[0].getDay(); // 0 = domingo
  let offset = firstWeekday === 0 ? 6 : firstWeekday - 1;
  for (let i = 0; i < offset; i++) currentWeek.push(null);
  days.forEach(day => {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });
  if (currentWeek.length) {
    while (currentWeek.length < 7) currentWeek.push(null);
    weeks.push(currentWeek);
  }
  return weeks;
}

export function getTasksForDate(projectId, date) {
  const tasks = TaskService.getByProject(projectId);
  const target = new Date(date);
  target.setHours(0,0,0,0);
  return tasks.filter(t => {
    if (!t.dueDate) return false;
    const taskDate = new Date(t.dueDate);
    taskDate.setHours(0,0,0,0);
    return taskDate.getTime() === target.getTime();
  });
}

export function getMonthNames() {
  return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
}

export function getWeekDays() {
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
}