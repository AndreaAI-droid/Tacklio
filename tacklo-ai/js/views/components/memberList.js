import AuthService from '../../services/authService.js';
import { initials } from '../../utils/helpers.js';

export function renderMemberList({ project, canEdit, currentUid }) {
  if (!project.members.length) return '<p style="color:var(--text-muted);font-size:13px">No members yet.</p>';
  return project.members.map(m => {
    const user = AuthService.getUserById(m.uid);
    const name = user ? user.username : m.uid;
    const isOwner = m.role === 'owner';
    const isSelf = m.uid === currentUid;
    const removeBtn = canEdit && !isOwner && !isSelf
      ? `<button class="member-chip-remove remove-member-btn" data-uid="${m.uid}" title="Remove member"><i class="fa fa-xmark"></i></button>`
      : '';
    return `
      <div class="member-chip">
        <div class="member-avatar">${initials(name)}</div>
        <span class="member-chip-name">${name}</span>
        <span class="member-chip-role">${m.role}</span>
        ${removeBtn}
      </div>
    `;
  }).join('');
}
