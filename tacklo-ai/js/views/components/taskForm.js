// views/components/taskForm.js
import AuthService from '../../services/authService.js';

export function renderTaskForm({ project, task = null, prefillDueDate = null }) {
  const members = project.members.map(m => {
    const user = AuthService.getUserById(m.uid);
    return user ? `<option value="${user.uid}" ${task && task.assignedTo === user.uid ? 'selected' : ''}>${user.username} (${m.role})</option>` : '';
  }).join('');

  const isEdit = !!task;
  const dueDateValue = prefillDueDate || (isEdit ? task.dueDate : '');
  const subtasksValue = isEdit && task.subtasks ? task.subtasks.map(st => st.text).join('\n') : '';

  return `
    <h2 class="modal-title">${isEdit ? 'Edit Task' : 'New Task'}</h2>
    <div class="form-group">
      <label>Title *</label>
      <input type="text" id="task-title-input" value="${isEdit ? task.title : ''}" placeholder="Task title" />
    </div>
    <div class="form-group">
      <label>Description</label>
      <textarea id="task-desc-input" rows="3" style="resize:vertical">${isEdit ? task.description : ''}</textarea>
    </div>
    <div class="form-group">
      <label>Subtasks (one per line)</label>
      <textarea id="task-subtasks-input" rows="2" placeholder="Buy groceries&#10;Call client">${subtasksValue}</textarea>
    </div>
    <div class="form-group">
      <label>Due Date</label>
      <input type="datetime-local" id="task-due-input" value="${dueDateValue}" />
    </div>
    <div class="form-group">
      <label>Assigned To</label>
      <select id="task-assign-input">
        <option value="">— Unassigned —</option>
        ${members}
      </select>
    </div>
    ${isEdit ? `
    <div class="form-group">
      <label>Add Attachment</label>
      <input type="text" id="task-attach-name" placeholder="Name/label" style="margin-bottom:6px" />
      <input type="text" id="task-attach-url" placeholder="URL (https://...)" />
    </div>` : ''}
    <div id="task-form-error" class="error-msg"></div>
    <div class="modal-footer">
      <button class="btn-secondary" id="task-form-cancel">Cancel</button>
      <button class="btn-primary" id="task-form-submit">${isEdit ? 'Save Changes' : 'Create Task'}</button>
    </div>
  `;
}