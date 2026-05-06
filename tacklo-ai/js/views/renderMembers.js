import { renderMemberList } from './components/memberList.js';

export function renderMembers({ project, canEdit, currentUid, onRemove }) {
  const container = document.getElementById('members-container');
  if (!container) return;

  container.innerHTML = `<div class="members-grid">${renderMemberList({ project, canEdit, currentUid })}</div>`;

  container.querySelectorAll('.remove-member-btn').forEach(btn => {
    btn.addEventListener('click', () => onRemove(btn.dataset.uid));
  });
}
