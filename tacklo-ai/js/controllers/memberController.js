import ProjectService from '../services/projectService.js';
import AuthService from '../services/authService.js';
import { appState } from '../core/state.js';
import { eventBus } from '../core/eventBus.js';
import { showModal, closeModal, getModalContent } from '../views/components/modalHelper.js';
import { showToast } from '../utils/helpers.js';

const MemberController = {
  openAddMemberModal() {
    const projectId = appState.get('selectedProjectId');
    if (!projectId) return;

    showModal(`
      <h2 class="modal-title"><i class="fa fa-user-plus" style="color:var(--accent)"></i> Add Member</h2>
      <div class="form-group">
        <label>Email or Username</label>
        <input type="text" id="member-identifier" placeholder="user@email.com or username" />
      </div>
      <div class="form-group">
        <label>Role</label>
        <select id="member-role">
          <option value="member">Member</option>
          <option value="co-owner">Co-Owner</option>
        </select>
      </div>
      <div id="member-error" class="error-msg"></div>
      <div class="modal-footer">
        <button class="btn-secondary" id="member-cancel">Cancel</button>
        <button class="btn-primary" id="member-add">Add Member</button>
      </div>
    `);
    const modal = getModalContent();
    modal.querySelector('#member-cancel').addEventListener('click', closeModal);
    modal.querySelector('#member-add').addEventListener('click', () => {
      const identifier = modal.querySelector('#member-identifier').value.trim();
      const role = modal.querySelector('#member-role').value;
      if (!identifier) { modal.querySelector('#member-error').textContent = 'Enter an email or username.'; return; }
      const user = AuthService.getUserByEmailOrName(identifier);
      if (!user) { modal.querySelector('#member-error').textContent = 'No user found with that email or username.'; return; }
      const result = ProjectService.addMember(projectId, user.uid, role);
      if (result.error) { modal.querySelector('#member-error').textContent = result.error; return; }
      closeModal();
      eventBus.emit('membersUpdated');
      showToast(`${user.username} added as ${role}.`, 'success');
    });
  },

  removeMember(uid) {
    const projectId = appState.get('selectedProjectId');
    if (!projectId) return;
    const user = AuthService.getUserById(uid);
    if (!confirm(`Remove ${user ? user.username : uid} from this project?`)) return;
    ProjectService.removeMember(projectId, uid);
    eventBus.emit('membersUpdated');
    showToast('Member removed.', 'info');
  },

  addMemberByIdentifier(projectId, identifier, role) {
    const user = AuthService.getUserByEmailOrName(identifier);
    if (!user) return { error: `No user found: ${identifier}` };
    const result = ProjectService.addMember(projectId, user.uid, role || 'member');
    if (result.error) return result;
    eventBus.emit('membersUpdated');
    return { success: true, user };
  }
};

export default MemberController;
