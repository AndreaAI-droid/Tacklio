import AuthService from '../services/authService.js';
import ProjectService from '../services/projectService.js';
import TaskService from '../services/taskService.js';
import { appState } from '../core/state.js';
import { eventBus } from '../core/eventBus.js';
import { showModal, closeModal, getModalContent } from '../views/components/modalHelper.js';
import { showToast } from '../utils/helpers.js';

const ProfileController = {
  openPanel() {
    const uid = appState.get('currentUserId');
    const user = AuthService.getUserById(uid);
    if (!user) return;

    const allProjects = ProjectService.getAll();
    const owned = allProjects.filter(p => ProjectService.isOwner(p, uid));
    const participating = allProjects.filter(p => !ProjectService.isOwner(p, uid) && p.members.some(m => m.uid === uid));

    const ownedHtml = owned.length
      ? owned.map(p => `
        <div class="profile-project-row">
          <span>${p.name}</span>
          <button class="btn-danger delete-proj-btn" data-id="${p.id}" style="font-size:12px;padding:4px 10px">Delete</button>
        </div>`).join('')
      : '<p style="font-size:12px;color:var(--text-muted)">No owned projects.</p>';

    const participatingHtml = participating.length
      ? participating.map(p => `
        <div class="profile-project-row">
          <span>${p.name}</span>
          <button class="btn-secondary leave-proj-btn" data-id="${p.id}" style="font-size:12px;padding:4px 10px">Leave</button>
        </div>`).join('')
      : '<p style="font-size:12px;color:var(--text-muted)">Not participating in any other projects.</p>';

    showModal(`
      <h2 class="modal-title"><i class="fa fa-user-circle" style="color:var(--accent)"></i> My Account</h2>
      <div class="profile-info-row">
        <label>Username</label>
        <span>${user.username}</span>
      </div>
      <div class="profile-info-row">
        <label>Email</label>
        <span>${user.email}</span>
      </div>
      <div class="profile-uid">UID: ${user.uid}</div>
      <div class="profile-section-title">Projects I Own</div>
      ${ownedHtml}
      <div class="profile-section-title">Projects I Participate In</div>
      ${participatingHtml}
      <div class="modal-footer" style="margin-top:20px;justify-content:space-between">
        <button class="btn-danger" id="profile-logout"><i class="fa fa-right-from-bracket"></i> Log Out</button>
        <button class="btn-secondary" id="profile-close">Close</button>
      </div>
    `, { wide: false });

    const modal = getModalContent();

    modal.querySelector('#profile-close').addEventListener('click', closeModal);
    modal.querySelector('#profile-logout').addEventListener('click', () => {
      AuthService.logout();
      location.reload();
    });

    modal.querySelectorAll('.delete-proj-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.id;
        const proj = ProjectService.getById(pid);
        if (!confirm(`Delete "${proj?.name}"? All tasks will be removed.`)) return;
        TaskService.deleteByProject(pid);
        ProjectService.delete(pid);
        if (appState.get('selectedProjectId') === pid) appState.set('selectedProjectId', null);
        eventBus.emit('projectsUpdated');
        showToast('Project deleted.', 'info');
        closeModal();
      });
    });

    modal.querySelectorAll('.leave-proj-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.id;
        ProjectService.removeMember(pid, uid);
        if (appState.get('selectedProjectId') === pid) appState.set('selectedProjectId', null);
        eventBus.emit('projectsUpdated');
        showToast('You left the project.', 'info');
        closeModal();
      });
    });
  }
};

export default ProfileController;
