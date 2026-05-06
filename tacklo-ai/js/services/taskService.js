// services/taskService.js
import StorageService from '../core/store.js';
import { Task } from '../models/Task.js';

const TASKS_KEY = 'tacklo_tasks';

const TaskService = {
  _getAll() { return StorageService.get(TASKS_KEY) || []; },
  _save(tasks) { StorageService.set(TASKS_KEY, tasks); },

  getByProject(projectId) {
    return this._getAll().filter(t => t.projectId === projectId);
  },

  create({ projectId, title, description, dueDate, assignedTo }) {
    const tasks = this._getAll();
    const id = 'task_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
    const task = new Task({ id, projectId, title, description, dueDate, assignedTo, status: 'pending', attachments: [], subtasks: [] });
    tasks.push(task);
    this._save(tasks);
    return task;
  },

  update(taskId, updates) {
    const tasks = this._getAll();
    const idx = tasks.findIndex(t => t.id === taskId);
    if (idx === -1) return null;
    tasks[idx] = { ...tasks[idx], ...updates };
    this._save(tasks);
    return tasks[idx];
  },

  delete(taskId) {
    const tasks = this._getAll().filter(t => t.id !== taskId);
    this._save(tasks);
  },

  deleteByProject(projectId) {
    const tasks = this._getAll().filter(t => t.projectId !== projectId);
    this._save(tasks);
  },

  addAttachment(taskId, attachment) {
    const tasks = this._getAll();
    const idx = tasks.findIndex(t => t.id === taskId);
    if (idx === -1) return null;
    tasks[idx].attachments = [...(tasks[idx].attachments || []), attachment];
    this._save(tasks);
    return tasks[idx];
  },

  addSubtask(taskId, text) {
    const tasks = this._getAll();
    const idx = tasks.findIndex(t => t.id === taskId);
    if (idx === -1) return null;
    tasks[idx].subtasks.push({ text, completed: false });
    this._save(tasks);
    return tasks[idx];
  },

  toggleSubtask(taskId, subtaskIndex) {
    const tasks = this._getAll();
    const idx = tasks.findIndex(t => t.id === taskId);
    if (idx === -1) return null;
    if (tasks[idx].subtasks[subtaskIndex]) {
      tasks[idx].subtasks[subtaskIndex].completed = !tasks[idx].subtasks[subtaskIndex].completed;
      this._save(tasks);
    }
    return tasks[idx];
  }
};

export default TaskService;