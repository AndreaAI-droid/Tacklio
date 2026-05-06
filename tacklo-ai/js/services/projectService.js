// services/projectService.js
import StorageService from '../core/store.js';
import { Project } from '../models/Project.js';
import { ROLES } from '../models/Role.js';

const PROJECTS_KEY = 'tacklo_projects';

const ProjectService = {
  _getAll() { return StorageService.get(PROJECTS_KEY) || []; },
  _save(projects) { StorageService.set(PROJECTS_KEY, projects); },

  getAll() { return this._getAll(); },

  getById(id) { return this._getAll().find(p => p.id === id) || null; },

  getForUser(uid) {
    return this._getAll().filter(p => p.members.some(m => m.uid === uid));
  },

  create(name, ownerId) {
    const projects = this._getAll();
    const id = 'proj_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
    const project = new Project({ id, name, ownerId, members: [{ uid: ownerId, role: ROLES.OWNER }] });
    projects.push(project);
    this._save(projects);
    return project;
  },

  delete(projectId) {
    const projects = this._getAll().filter(p => p.id !== projectId);
    this._save(projects);
  },

  addMember(projectId, uid, role) {
    const projects = this._getAll();
    const idx = projects.findIndex(p => p.id === projectId);
    if (idx === -1) return { error: 'Project not found.' };
    const project = projects[idx];
    if (project.members.find(m => m.uid === uid)) return { error: 'User is already a member.' };
    project.members.push({ uid, role: role || ROLES.MEMBER });
    this._save(projects);
    return { project };
  },

  removeMember(projectId, uid) {
    const projects = this._getAll();
    const idx = projects.findIndex(p => p.id === projectId);
    if (idx === -1) return;
    projects[idx].members = projects[idx].members.filter(m => m.uid !== uid);
    this._save(projects);
  },

  getMemberRole(project, uid) {
    const m = project.members.find(m => m.uid === uid);
    return m ? m.role : null;
  },

  canEdit(project, uid) {
    const role = this.getMemberRole(project, uid);
    return role === ROLES.OWNER || role === ROLES.CO_OWNER;
  },

  isOwner(project, uid) {
    return project.ownerId === uid;
  },

  archive(projectId) {
    const projects = this._getAll();
    const idx = projects.findIndex(p => p.id === projectId);
    if (idx === -1) return null;
    projects[idx].status = 'archived';
    this._save(projects);
    return projects[idx];
  },

  reactivate(projectId) {
    const projects = this._getAll();
    const idx = projects.findIndex(p => p.id === projectId);
    if (idx === -1) return null;
    projects[idx].status = 'active';
    this._save(projects);
    return projects[idx];
  },

  getActiveForUser(uid) {
    return this.getForUser(uid).filter(p => p.status === 'active');
  },

  getArchivedForUser(uid) {
    return this.getForUser(uid).filter(p => p.status === 'archived');
  }
};

export default ProjectService;