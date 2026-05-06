const overlay = document.getElementById('generic-modal');
const box = document.getElementById('generic-modal-box');
const contentEl = document.getElementById('modal-content');
const closeBtn = document.getElementById('modal-close-btn');

closeBtn.addEventListener('click', closeModal);
overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });

export function showModal(html, { wide = false, onClose } = {}) {
  contentEl.innerHTML = html;
  box.style.maxWidth = wide ? '640px' : '480px';
  overlay.style.display = 'flex';
  if (onClose) overlay._onClose = onClose;
}

export function closeModal() {
  overlay.style.display = 'none';
  if (overlay._onClose) { overlay._onClose(); overlay._onClose = null; }
}

export function getModalContent() { return contentEl; }
