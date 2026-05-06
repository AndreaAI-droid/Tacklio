// controllers/taskController.js
import TaskService from '../services/taskService.js';
import ProjectService from '../services/projectService.js';
import { appState } from '../core/state.js';
import { eventBus } from '../core/eventBus.js';
import { showModal, closeModal, getModalContent } from '../views/components/modalHelper.js';
import { renderTaskForm } from '../views/components/taskForm.js';
import { showToast } from '../utils/helpers.js';

const TaskController = {
  openCreateModal() {
    const projectId = appState.get('selectedProjectId');
    if (!projectId) return;
    const project = ProjectService.getById(projectId);
    if (!project) return;

    showModal(renderTaskForm({ project }));
    const modal = getModalContent();
    modal.querySelector('#task-form-cancel').addEventListener('click', closeModal);
    modal.querySelector('#task-form-submit').addEventListener('click', () => {
      const title = modal.querySelector('#task-title-input').value.trim();
      const description = modal.querySelector('#task-desc-input').value.trim();
      const dueDate = modal.querySelector('#task-due-input').value;
      const assignedTo = modal.querySelector('#task-assign-input').value;
      if (!title) { modal.querySelector('#task-form-error').textContent = 'Title is required.'; return; }
      // Subtasks
      const subtasksText = modal.querySelector('#task-subtasks-input')?.value.trim() || '';
      const subtasks = subtasksText.split('\n').filter(line => line.trim()).map(text => ({ text: text.trim(), completed: false }));
      TaskService.create({ projectId, title, description, dueDate, assignedTo, subtasks });
      closeModal();
      eventBus.emit('tasksUpdated');
      showToast('Task created!', 'success');
    });
  },

  openCreateModalWithDate(date) {
    const projectId = appState.get('selectedProjectId');
    if (!projectId) return;
    const project = ProjectService.getById(projectId);
    if (!project) return;
    const formattedDate = date.toISOString().slice(0, 16); // datetime-local format
    showModal(renderTaskForm({ project, prefillDueDate: formattedDate }));
    const modal = getModalContent();
    modal.querySelector('#task-form-cancel').addEventListener('click', closeModal);
    modal.querySelector('#task-form-submit').addEventListener('click', () => {
      const title = modal.querySelector('#task-title-input').value.trim();
      const description = modal.querySelector('#task-desc-input').value.trim();
      const dueDate = modal.querySelector('#task-due-input').value;
      const assignedTo = modal.querySelector('#task-assign-input').value;
      if (!title) { modal.querySelector('#task-form-error').textContent = 'Title is required.'; return; }
      const subtasksText = modal.querySelector('#task-subtasks-input')?.value.trim() || '';
      const subtasks = subtasksText.split('\n').filter(line => line.trim()).map(text => ({ text: text.trim(), completed: false }));
      TaskService.create({ projectId, title, description, dueDate, assignedTo, subtasks });
      closeModal();
      eventBus.emit('tasksUpdated');
      showToast('Task created!', 'success');
    });
  },

  openEditModal(taskId) {
    const task = TaskService._getAll().find(t => t.id === taskId);
    if (!task) return;
    const project = ProjectService.getById(task.projectId);
    if (!project) return;

    showModal(renderTaskForm({ project, task }));
    const modal = getModalContent();
    modal.querySelector('#task-form-cancel').addEventListener('click', closeModal);
    modal.querySelector('#task-form-submit').addEventListener('click', () => {
      const title = modal.querySelector('#task-title-input').value.trim();
      const description = modal.querySelector('#task-desc-input').value.trim();
      const dueDate = modal.querySelector('#task-due-input').value;
      const assignedTo = modal.querySelector('#task-assign-input').value;
      if (!title) { modal.querySelector('#task-form-error').textContent = 'Title is required.'; return; }
      const updates = { title, description, dueDate, assignedTo };
      const attachName = modal.querySelector('#task-attach-name')?.value.trim();
      const attachUrl = modal.querySelector('#task-attach-url')?.value.trim();
      if (attachUrl) {
        const existing = task.attachments || [];
        updates.attachments = [...existing, { name: attachName || attachUrl, url: attachUrl }];
      }
      TaskService.update(taskId, updates);
      closeModal();
      eventBus.emit('tasksUpdated');
      showToast('Task updated!', 'success');
    });
  },

  markDone(taskId) {
    // Confirmación con modal en lugar de confirm nativo
    if (confirm('Are you sure this task is 100% complete?')) {
      TaskService.update(taskId, { status: 'done' });
      eventBus.emit('tasksUpdated');
      showToast('Task marked as done!', 'success');
    } else {
      showToast('Task remains pending.', 'info');
    }
  },

  deleteTask(taskId) {
    if (confirm('Delete this task permanently?')) {
      TaskService.delete(taskId);
      eventBus.emit('tasksUpdated');
      showToast('Task deleted.', 'info');
    } else {
      showToast('Deletion cancelled.', 'info');
    }
  }
};

export default TaskController;