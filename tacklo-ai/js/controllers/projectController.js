import ProjectService from '../services/projectService.js';
import TaskService from '../services/taskService.js';
import { appState } from '../core/state.js';
import { eventBus } from '../core/eventBus.js';
import { showModal, closeModal } from '../views/components/modalHelper.js';
import { validateProjectName } from '../utils/validators.js';
import { showToast } from '../utils/helpers.js';

const ProjectController = {
  openCreateModal() {
    showModal(`
      <h2 class="modal-title"><i class="fa fa-folder-plus" style="color:var(--accent)"></i> New Project</h2>
      <div class="form-group">
        <label>Project Name *</label>
        <input type="text" id="proj-name-input" placeholder="My Awesome Project" />
      </div>
      <div id="proj-error" class="error-msg"></div>
      <div class="modal-footer">
        <button class="btn-secondary" id="proj-cancel">Cancel</button>
        <button class="btn-primary" id="proj-create">Create Project</button>
      </div>
    `);
    document.getElementById('proj-cancel').addEventListener('click', closeModal);
    document.getElementById('proj-create').addEventListener('click', () => {
      const name = document.getElementById('proj-name-input').value.trim();
      if (!validateProjectName(name)) {
        document.getElementById('proj-error').textContent = 'Project name is required.';
        return;
      }
      const uid = appState.get('currentUserId');
      const project = ProjectService.create(name, uid);
      closeModal();
      appState.set('selectedProjectId', project.id);
      eventBus.emit('projectsUpdated');
      showToast(`Project "${name}" created!`, 'success');
    });
    document.getElementById('proj-name-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') document.getElementById('proj-create').click();
    });
  },

  selectProject(id) {
    appState.set('selectedProjectId', id);
    eventBus.emit('projectSelected', id);
  },

  deleteProject(projectId) {
    const project = ProjectService.getById(projectId);
    if (!project) return;
    const uid = appState.get('currentUserId');
    if (!ProjectService.isOwner(project, uid)) {
      showToast('Only the owner can delete this project.', 'error');
      return;
    }
    if (!confirm(`Delete project "${project.name}"? This will also delete all its tasks.`)) return;
    TaskService.deleteByProject(projectId);
    ProjectService.delete(projectId);
    if (appState.get('selectedProjectId') === projectId) {
      appState.set('selectedProjectId', null);
    }
    eventBus.emit('projectsUpdated');
    showToast(`Project deleted.`, 'info');
  }
};

export default ProjectController;
