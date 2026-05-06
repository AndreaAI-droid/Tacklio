// views/renderTasks.js
import { formatDate, formatRelativeDate, initials } from '../utils/helpers.js';
import AuthService from '../services/authService.js';
import TaskService from '../services/taskService.js';
import { showModal, closeModal } from './components/modalHelper.js';

export function renderTasks({ tasks, project, currentUid, canEdit, onMarkDone, onDelete, onEdit }) {
  const container = document.getElementById('tasks-container');
  if (!container) return;

  if (!tasks.length) {
    container.innerHTML = `<div class="empty-state"><i class="fa fa-clipboard-list"></i><p>No tasks yet. Create one manually or ask the AI!</p></div>`;
    return;
  }

  const sorted = [...tasks].sort((a, b) => {
    if (a.dueDate && b.dueDate) return new Date(a.dueDate) - new Date(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return a.createdAt - b.createdAt;
  });

  container.innerHTML = `<div class="tasks-grid">${sorted.map(task => {
    const isDone = task.status === 'done';
    const assignee = task.assignedTo ? AuthService.getUserById(task.assignedTo) : null;
    const assigneeName = assignee ? assignee.username : (task.assignedTo || 'Unassigned');
    const isAssignee = task.assignedTo === currentUid;
    const canDone = (isAssignee || canEdit) && !isDone;
    const canDelete = canEdit;
    const canEditTask = canEdit;

    const attachHtml = (task.attachments || []).map(a =>
      `<a href="${a.url}" target="_blank" class="task-attachment-pill"><i class="fa fa-paperclip"></i>${a.name || 'Link'}</a>`
    ).join('');

    const subtasksHtml = (task.subtasks || []).map((st, idx) => `
      <label style="display:block; font-size:12px; margin:4px 0;">
        <input type="checkbox" class="subtask-check" data-task-id="${task.id}" data-idx="${idx}" ${st.completed ? 'checked' : ''}>
        ${st.text}
      </label>
    `).join('');

    return `
      <div class="task-card ${isDone ? 'done' : ''}" data-id="${task.id}">
        <div class="task-card-header">
          <div class="task-card-title">${task.title}</div>
          <div class="task-card-actions">
            <span class="task-status-badge ${isDone ? 'done' : 'pending'}">${isDone ? '✓ Done' : 'Pending'}</span>
            ${canDone ? `<button class="task-action-btn done-btn" data-id="${task.id}"><i class="fa fa-check"></i> Done</button>` : ''}
            ${canEditTask ? `<button class="task-action-btn edit-btn" data-id="${task.id}"><i class="fa fa-pen"></i></button>` : ''}
            ${canDelete ? `<button class="task-action-btn delete-btn" data-id="${task.id}"><i class="fa fa-trash"></i></button>` : ''}
          </div>
        </div>
        ${task.description ? `<div class="task-card-desc">${task.description}</div>` : ''}
        ${subtasksHtml ? `<div class="task-subtasks" style="margin: 8px 0;">${subtasksHtml}</div>` : ''}
        <div class="task-card-meta">
          <span class="task-meta-item"><i class="fa fa-user"></i> ${assigneeName}</span>
          ${task.dueDate ? `<span class="task-meta-item"><i class="fa fa-calendar"></i> ${formatDate(task.dueDate)} · ${formatRelativeDate(task.dueDate)}</span>` : ''}
        </div>
        ${attachHtml ? `<div class="task-attachments">${attachHtml}</div>` : ''}
      </div>
    `;
  }).join('')}</div>`;

  // Event listeners
  container.querySelectorAll('.done-btn').forEach(btn =>
    btn.addEventListener('click', () => {
      if (confirm('Is this task 100% completed?')) {
        onMarkDone(btn.dataset.id);
      } else {
        showToast('Task remains pending.', 'info');
      }
    })
  );
  container.querySelectorAll('.delete-btn').forEach(btn =>
    btn.addEventListener('click', () => {
      if (confirm('Delete this task permanently?')) {
        onDelete(btn.dataset.id);
      } else {
        showToast('Deletion cancelled.', 'info');
      }
    })
  );
  container.querySelectorAll('.edit-btn').forEach(btn =>
    btn.addEventListener('click', () => onEdit(btn.dataset.id))
  );

  // Subtask checkboxes
  container.querySelectorAll('.subtask-check').forEach(cb => {
    cb.addEventListener('change', (e) => {
      const taskId = cb.dataset.taskId;
      const idx = parseInt(cb.dataset.idx);
      TaskService.toggleSubtask(taskId, idx);
      showToast('Subtask updated', 'info');
    });
  });
}