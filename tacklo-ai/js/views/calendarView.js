// js/views/calendarView.js
import { getMonthDays, getWeeksOfMonth, getTasksForDate, getMonthNames, getWeekDays } from '../services/calendarService.js';
import { appState } from '../core/state.js';
import { eventBus } from '../core/eventBus.js';
import TaskController from '../controllers/taskController.js';

let currentView = 'month';
let currentDate = new Date();
let currentYear = currentDate.getFullYear();
let currentMonth = currentDate.getMonth();
let selectedDate = null;

export function renderCalendar(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const html = `
    <div class="calendar-wrapper">
      <div class="calendar-header">
        <div class="calendar-title" id="calendar-title"></div>
        <div class="calendar-nav">
          <button id="cal-prev"><i class="fa fa-chevron-left"></i></button>
          <button id="cal-next"><i class="fa fa-chevron-right"></i></button>
        </div>
        <div class="calendar-view-buttons">
          <button data-view="year">Year</button>
          <button data-view="month">Month</button>
          <button data-view="week">Week</button>
          <button data-view="day">Day</button>
        </div>
      </div>
      <div id="calendar-grid-container"></div>
      <div class="calendar-quick-jump">
        <input type="date" id="calendar-jump-input" />
        <button id="calendar-jump-btn" class="btn-secondary">Go to date</button>
      </div>
    </div>
  `;
  container.innerHTML = html;
  attachEvents(container);
  refreshCalendar();
}

function attachEvents(container) {
  container.querySelector('#cal-prev').addEventListener('click', () => { navigate(-1); });
  container.querySelector('#cal-next').addEventListener('click', () => { navigate(1); });
  container.querySelectorAll('[data-view]').forEach(btn => {
    btn.addEventListener('click', (e) => { setView(e.target.dataset.view); });
  });
  container.querySelector('#calendar-jump-btn').addEventListener('click', () => {
    const input = container.querySelector('#calendar-jump-input');
    if (input.value) {
      const d = new Date(input.value);
      if (!isNaN(d.getTime())) {
        currentDate = d;
        currentYear = d.getFullYear();
        currentMonth = d.getMonth();
        refreshCalendar();
      }
    }
  });
  eventBus.on('calendarViewChange', ({ view, date }) => {
    if (view) setView(view);
    if (date) {
      if (view === 'year') currentYear = parseInt(date);
      else currentDate = new Date(date);
      refreshCalendar();
    }
  });
  eventBus.on('calendarGoToDate', ({ date }) => {
    const d = new Date(date);
    if (!isNaN(d.getTime())) {
      currentDate = d;
      currentYear = d.getFullYear();
      currentMonth = d.getMonth();
      refreshCalendar();
    }
  });
}

function navigate(delta) {
  if (currentView === 'year') {
    currentYear += delta;
    refreshCalendar();
  } else if (currentView === 'month') {
    currentMonth += delta;
    if (currentMonth < 0) { currentMonth = 11; currentYear--; }
    if (currentMonth > 11) { currentMonth = 0; currentYear++; }
    currentDate = new Date(currentYear, currentMonth, 1);
    refreshCalendar();
  } else if (currentView === 'week') {
    currentDate.setDate(currentDate.getDate() + delta * 7);
    currentYear = currentDate.getFullYear();
    currentMonth = currentDate.getMonth();
    refreshCalendar();
  } else if (currentView === 'day') {
    currentDate.setDate(currentDate.getDate() + delta);
    currentYear = currentDate.getFullYear();
    currentMonth = currentDate.getMonth();
    refreshCalendar();
  }
}

function setView(view) {
  currentView = view;
  refreshCalendar();
}

function refreshCalendar() {
  const titleEl = document.getElementById('calendar-title');
  const gridContainer = document.getElementById('calendar-grid-container');
  if (!gridContainer) return;
  const projectId = appState.get('selectedProjectId');
  
  if (currentView === 'year') {
    titleEl.innerHTML = `${currentYear}`;
    gridContainer.className = 'calendar-year-view'; // clase específica para año
    const months = getMonthNames();
    gridContainer.innerHTML = `<div class="calendar-grid">${months.map((m, idx) => {
      return `<div class="calendar-month-item" data-month="${idx}">${m}</div>`;
    }).join('')}</div>`;
    gridContainer.querySelectorAll('.calendar-month-item').forEach(el => {
      el.addEventListener('click', (e) => {
        currentMonth = parseInt(e.currentTarget.dataset.month);
        currentDate = new Date(currentYear, currentMonth, 1);
        setView('month');
      });
    });
  } 
  else if (currentView === 'month') {
    titleEl.innerHTML = `${getMonthNames()[currentMonth]} ${currentYear}`;
    // Aseguramos que no tenga clases que alteren el grid
    gridContainer.className = ''; 
    const weeks = getWeeksOfMonth(currentYear, currentMonth);
    const weekDays = getWeekDays();
    let gridHtml = `<div class="calendar-grid">${weekDays.map(d => `<div class="calendar-weekday">${d}</div>`).join('')}`;
    weeks.forEach(week => {
      week.forEach(day => {
        const dateStr = day ? `${day.getFullYear()}-${(day.getMonth()+1).toString().padStart(2,'0')}-${day.getDate().toString().padStart(2,'0')}` : '';
        const hasTasks = projectId && day ? getTasksForDate(projectId, day).length > 0 : false;
        const isToday = day && day.toDateString() === new Date().toDateString();
        const isSelected = selectedDate && day && day.toDateString() === selectedDate.toDateString();
        gridHtml += `<div class="calendar-day ${hasTasks ? 'has-task' : ''} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}" data-date="${dateStr}">${day ? day.getDate() : ''}</div>`;
      });
    });
    gridHtml += `</div>`;
    gridContainer.innerHTML = gridHtml;
    gridContainer.querySelectorAll('.calendar-day').forEach(el => {
      if (el.dataset.date) {
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          const pickedDate = new Date(el.dataset.date);
          selectedDate = pickedDate;
          TaskController.openCreateModalWithDate(pickedDate);
          refreshCalendar();
        });
      }
    });
  } 
  else if (currentView === 'week') {
    gridContainer.className = '';
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - (currentDate.getDay() === 0 ? 6 : currentDate.getDay() - 1));
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      weekDays.push(d);
    }
    titleEl.innerHTML = `Week of ${startOfWeek.toDateString()}`;
    gridContainer.innerHTML = `<div class="calendar-grid">${weekDays.map(day => {
      const hasTasks = projectId ? getTasksForDate(projectId, day).length > 0 : false;
      return `<div class="calendar-day ${hasTasks ? 'has-task' : ''}" data-date="${day.toISOString().slice(0,10)}"><strong>${day.toDateString()}</strong><div class="task-preview"></div></div>`;
    }).join('')}</div>`;
    gridContainer.querySelectorAll('.calendar-day').forEach(el => {
      el.addEventListener('click', () => {
        const d = new Date(el.dataset.date);
        currentDate = d;
        setView('day');
      });
    });
  } 
  else if (currentView === 'day') {
    gridContainer.className = '';
    titleEl.innerHTML = currentDate.toDateString();
    const tasks = projectId ? getTasksForDate(projectId, currentDate) : [];
    gridContainer.innerHTML = `<div class="calendar-day-detail">
      <h3>Tasks for ${currentDate.toDateString()}</h3>
      ${tasks.length ? tasks.map(t => `<div class="task-card" style="margin-bottom:8px;">${t.title}</div>`).join('') : '<p>No tasks.</p>'}
      <button id="add-task-day-btn" class="btn-primary">Add Task</button>
    </div>`;
    document.getElementById('add-task-day-btn')?.addEventListener('click', () => {
      TaskController.openCreateModalWithDate(currentDate);
    });
  }
}