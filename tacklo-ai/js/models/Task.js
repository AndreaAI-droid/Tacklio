// models/Task.js
export class Task {
  constructor({ id, projectId, title, description, dueDate, assignedTo, status, attachments, createdAt, subtasks = [] }) {
    this.id = id;
    this.projectId = projectId;
    this.title = title;
    this.description = description || '';
    this.dueDate = dueDate || '';
    this.assignedTo = assignedTo || '';
    this.status = status || 'pending';
    this.attachments = attachments || [];
    this.createdAt = createdAt || Date.now();
    this.subtasks = subtasks; // [{ text, completed }]
  }
}