// controllers/chatController.js
import AiService from '../services/aiService.js';
import ProjectService from '../services/projectService.js';
import TaskService from '../services/taskService.js';
import AuthService from '../services/authService.js';
import { appState } from '../core/state.js';
import { eventBus } from '../core/eventBus.js';
import { showToast } from '../utils/helpers.js';

const chatOverlay = document.getElementById('chat-modal');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const chatSendBtn = document.getElementById('chat-send-btn');
const chatCloseBtn = document.getElementById('chat-close-btn');

let messageHistory = [];

function buildContext() {
  const uid = appState.get('currentUserId');
  const user = AuthService.getUserById(uid);
  const projectId = appState.get('selectedProjectId');
  const project = projectId ? ProjectService.getById(projectId) : null;
  const tasks = project ? TaskService.getByProject(projectId) : [];
  const members = project ? project.members.map(m => {
    const u = AuthService.getUserById(m.uid);
    return u ? `${u.username} (${m.role})` : m.uid;
  }) : [];
  return [
    user ? `Current user: ${user.username} <${user.email}>` : '',
    project ? `Selected project: "${project.name}" (id: ${project.id})` : 'No project selected.',
    project ? `Members: ${members.join(', ')}` : '',
    project ? `Tasks (${tasks.length}): ${tasks.map(t => `"${t.title}" [${t.status}]`).join(', ')}` : ''
  ].filter(Boolean).join('\n');
}

function appendMessage(role, text) {
  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;
  const avatarIcon = role === 'ai' ? '<i class="fa fa-robot"></i>' : '<i class="fa fa-user"></i>';
  const bubble = text.replace(/```json[\s\S]*?```/g, '').trim()
    .replace(/\n/g, '<br>');
  div.innerHTML = `
    <div class="chat-msg-avatar">${avatarIcon}</div>
    <div class="chat-msg-bubble">${bubble}</div>
  `;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return div;
}

function appendTyping() {
  const div = document.createElement('div');
  div.className = 'chat-msg ai';
  div.id = 'chat-typing-indicator';
  div.innerHTML = `
    <div class="chat-msg-avatar"><i class="fa fa-robot"></i></div>
    <div class="chat-msg-bubble"><div class="chat-typing"><span></span><span></span><span></span></div></div>
  `;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return div;
}

function removeTyping() {
  const el = document.getElementById('chat-typing-indicator');
  if (el) el.remove();
}

function renderActionCard(action, container) {
  const card = document.createElement('div');
  card.className = 'chat-action-card';
  let title = '';
  let detail = '';
  if (action.action === 'createProject') {
    title = '🗂 Create Project';
    detail = `Name: <strong>${action.data.name}</strong>`;
  } else if (action.action === 'suggestTask') {
    title = '✅ Create Task';
    detail = `Title: <strong>${action.data.title}</strong>${action.data.dueDate ? ` · Due: ${action.data.dueDate}` : ''}`;
  } else if (action.action === 'addMember') {
    title = '👤 Add Member';
    detail = `User: <strong>${action.data.identifier}</strong> as ${action.data.role || 'member'}`;
  }
  card.innerHTML = `
    <div class="action-title">${title}</div>
    <div style="font-size:12px;color:var(--text-secondary)">${detail}</div>
    <div class="chat-action-btns">
      <button class="chat-action-confirm confirm-btn">Confirm</button>
      <button class="chat-action-cancel cancel-btn">Dismiss</button>
    </div>
  `;
  card.querySelector('.confirm-btn').addEventListener('click', () => {
    executeAction(action);
    card.remove();
  });
  card.querySelector('.cancel-btn').addEventListener('click', () => card.remove());
  container.appendChild(card);
}

function executeAction(action) {
  const uid = appState.get('currentUserId');
  const projectId = appState.get('selectedProjectId');
  if (action.action === 'createProject') {
    const project = ProjectService.create(action.data.name, uid);
    appState.set('selectedProjectId', project.id);
    eventBus.emit('projectsUpdated');
    showToast(`Project "${action.data.name}" created!`, 'success');
  } else if (action.action === 'suggestTask' && projectId) {
    const project = ProjectService.getById(projectId);
    let assignedTo = '';
    if (action.data.assignedTo) {
      const u = AuthService.getUserByEmailOrName(action.data.assignedTo);
      if (u) assignedTo = u.uid;
    }
    TaskService.create({
      projectId,
      title: action.data.title,
      description: action.data.description || '',
      dueDate: action.data.dueDate || '',
      assignedTo
    });
    eventBus.emit('tasksUpdated');
    showToast(`Task "${action.data.title}" created!`, 'success');
  } else if (action.action === 'addMember' && projectId) {
    const user = AuthService.getUserByEmailOrName(action.data.identifier);
    if (!user) { showToast(`User not found: ${action.data.identifier}`, 'error'); return; }
    const result = ProjectService.addMember(projectId, user.uid, action.data.role || 'member');
    if (result.error) { showToast(result.error, 'error'); return; }
    eventBus.emit('membersUpdated');
    showToast(`${user.username} added!`, 'success');
  }
}

async function sendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = '';

  // NUEVO: Comprobar si es comando
  if (text.startsWith('/')) {
    const { CommandParser } = await import('../commands/commandParser.js');
    const { CommandExecutor } = await import('../commands/commandExecutor.js');
    const parsed = CommandParser.parse(text);
    if (parsed) {
      const result = await CommandExecutor.execute(parsed.cmd, parsed.args);
      if (result.error) appendMessage('ai', `❌ ${result.error}`);
      else appendMessage('ai', result.text);
      return;
    }
  }

  if (!AiService.getApiKey()) {
    appendMessage('ai', '⚠️ No API key configured. Please click **API Key** in the sidebar to set your OpenRouter API key.');
    return;
  }

  appendMessage('user', text);
  messageHistory.push({ role: 'user', content: text });

  const typing = appendTyping();
  chatSendBtn.disabled = true;

  const context = buildContext();
  const result = await AiService.sendMessage(messageHistory, context);
  removeTyping();
  chatSendBtn.disabled = false;

  if (result.error) {
    appendMessage('ai', `❌ Error: ${result.error}`);
    return;
  }

  messageHistory.push({ role: 'assistant', content: result.text });
  const aiMsgEl = appendMessage('ai', result.text);

  if (result.actions && result.actions.length) {
    result.actions.forEach(action => renderActionCard(action, aiMsgEl.querySelector('.chat-msg-bubble')));
  }
}

const ChatController = {
  init() {
    chatCloseBtn.addEventListener('click', () => { chatOverlay.style.display = 'none'; });
    chatOverlay.addEventListener('click', e => { if (e.target === chatOverlay) chatOverlay.style.display = 'none'; });
    chatSendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    });
  },

  open(prefill = '') {
    chatOverlay.style.display = 'flex';
    if (!chatMessages.children.length) {
      appendMessage('ai', 'Hi! I\'m Tacklo AI 👋 I can help you create projects, add tasks, manage members, and organize your work. What would you like to do?');
    }
    if (prefill) {
      chatInput.value = prefill;
      chatInput.focus();
    }
  }
};

export default ChatController;