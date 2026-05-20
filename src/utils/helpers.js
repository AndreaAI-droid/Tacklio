export function formatDate(dateStr) { if (!dateStr) return ''; return new Date(dateStr).toLocaleDateString() }
export function formatRelativeDate(dateStr) { /* igual que original */ }
export function initials(name) { return name ? name.slice(0,2).toUpperCase() : '?' }
export function showToast(msg, type='info') { /* crea toast en DOM */ }