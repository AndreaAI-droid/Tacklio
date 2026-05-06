import ProjectService from '../services/projectService.js';
import { appState } from '../core/state.js';

export function renderProjects(projects, currentUid, onSelect, onDelete) {
  const container = document.getElementById('project-list');
  if (!container) return;
  const selectedId = appState.get('selectedProjectId');

  if (!projects.length) {
    container.innerHTML = '<p style="padding:12px 8px;font-size:12px;color:var(--text-muted)">No projects yet. Create one!</p>';
    return;
  }

  container.innerHTML = projects.map(p => {
    const isActive = p.id === selectedId;
    const isOwner = ProjectService.isOwner(p, currentUid);
    const taskCount = (JSON.parse(localStorage.getItem('tacklo_tasks') || '[]')).filter(t => t.projectId === p.id).length;
    return `
      <div class="project-item ${isActive ? 'active' : ''}" data-id="${p.id}">
        <span class="project-item-name">${p.name}</span>
        <span class="project-badge">${taskCount}</span>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.project-item').forEach(el => {
    el.addEventListener('click', () => onSelect(el.dataset.id));
  });
}
