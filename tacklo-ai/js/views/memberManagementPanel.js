// js/views/memberManagementPanel.js
import AuthService from '../services/authService.js';
import ProjectService from '../services/projectService.js';
import { appState } from '../core/state.js';
import { eventBus } from '../core/eventBus.js';
import { showModal, closeModal, getModalContent } from './components/modalHelper.js';
import { showToast } from '../utils/helpers.js';

export function openMemberManagement(projectId) {
  const project = ProjectService.getById(projectId);
  if (!project) return;
  const currentUid = appState.get('currentUserId');
  const canEdit = ProjectService.canEdit(project, currentUid);
  if (!canEdit) {
    showToast('Only owners/co-owners can manage members.', 'error');
    return;
  }
  const membersList = project.members.map(m => {
    const user = AuthService.getUserById(m.uid);
    return { ...m, username: user?.username || m.uid, email: user?.email };
  });
  showModal(`
    <h2 class="modal-title"><i class="fa fa-users"></i> Manage Members – ${project.name}</h2>
    <div id="member-list-container" style="max-height: 300px; overflow-y: auto;">
      ${membersList.map(m => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:8px; border-bottom:1px solid var(--border);">
          <div><strong>${m.username}</strong> (${m.role})</div>
          <div>
            <select class="member-role-select" data-uid="${m.uid}" ${m.role === 'owner' ? 'disabled' : ''}>
              <option value="member" ${m.role === 'member' ? 'selected' : ''}>Member</option>
              <option value="co-owner" ${m.role === 'co-owner' ? 'selected' : ''}>Co-owner</option>
            </select>
            ${m.role !== 'owner' ? `<button class="btn-danger remove-member-btn" data-uid="${m.uid}" style="margin-left:8px; padding:4px 8px;"><i class="fa fa-trash"></i></button>` : ''}
          </div>
        </div>
      `).join('')}
    </div>
    <div class="modal-footer">
      <button class="btn-secondary" id="close-member-panel">Close</button>
    </div>
  `, { wide: true });
  const modal = getModalContent();
  modal.querySelectorAll('.member-role-select').forEach(sel => {
    sel.addEventListener('change', (e) => {
      const uid = e.target.dataset.uid;
      const newRole = e.target.value;
      const proj = ProjectService.getById(projectId);
      const member = proj.members.find(m => m.uid === uid);
      if (member && member.role !== 'owner') {
        member.role = newRole;
        ProjectService._save(ProjectService.getAll().map(p => p.id === projectId ? proj : p));
        showToast(`Role updated to ${newRole}`, 'success');
        eventBus.emit('membersUpdated');
        closeModal();
        openMemberManagement(projectId);
      }
    });
  });
  modal.querySelectorAll('.remove-member-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const uid = btn.dataset.uid;
      if (confirm('Remove this member?')) {
        ProjectService.removeMember(projectId, uid);
        eventBus.emit('membersUpdated');
        closeModal();
        openMemberManagement(projectId);
      }
    });
  });
  modal.querySelector('#close-member-panel').addEventListener('click', closeModal);
}