// models/Project.js
export class Project {
  constructor({ id, name, ownerId, members, createdAt, status = 'active' }) {
    this.id = id;
    this.name = name;
    this.ownerId = ownerId;
    this.members = members || [];
    this.createdAt = createdAt || Date.now();
    this.status = status; // 'active', 'archived'
  }
}