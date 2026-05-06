// app.js
import StorageService from './core/store.js';
import { appState } from './core/state.js';
import { eventBus } from './core/eventBus.js';

import AuthService from './services/authService.js';
import ProjectService from './services/projectService.js';
import TaskService from './services/taskService.js';
import AiService from './services/aiService.js';

import UserController from './controllers/userController.js';
import ProjectController from './controllers/projectController.js';
import TaskController from './controllers/taskController.js';
import MemberController from './controllers/memberController.js';
import ChatController from './controllers/chatController.js';
import ProfileController from './controllers/profileController.js';

import { renderProjects } from './views/renderProjects.js';
import { renderTasks } from './views/renderTasks.js';
import { renderMembers } from './views/renderMembers.js';
import { showModal, closeModal } from './views/components/modalHelper.js';
import { showToast } from './utils/helpers.js';

StorageService.initStorage();
const root = document.getElementById('app-root');

if (!UserController.ensureAuthenticated()) {
  UserController.renderAuthScreen(root);
} else {
  buildMainUI();
}

function buildMainUI() {
  const uid = appState.get('currentUserId');
  const user = AuthService.getUserById(uid);

  root.innerHTML = `
    <nav class="sidebar" id="sidebar">
      <div class="sidebar-logo">
        <div class="logo-text">Tacklo AI</div>
        <div class="logo-sub">by YisoTechnologies</div>
      </div>
      <div class="sidebar-section">
        <div class="sidebar-section-label">Projects</div>
        <div class="sidebar-new-project" id="new-project-btn">
          <i class="fa fa-plus"></i> New Project
        </div>
        <div class="project-list" id="project-list"></div>
      </div>
      <div class="sidebar-bottom">
        <button class="sidebar-btn" id="account-btn">
          <i class="fa fa-user"></i>
          <span>${user ? user.username : 'My Account'}</span>
        </button>
        <button class="sidebar-btn" id="apikey-btn">
          <i class="fa fa-key"></i>
          <span>API Key</span>
        </button>
      </div>
    </nav>
    <main class="main-area" id="main-area">
      <div id="main-inner" style="display:flex;flex-direction:column;flex:1;overflow:hidden;"></div>
    </main>
  `;

  ChatController.init();
  document.getElementById('new-project-btn').addEventListener('click', () => ProjectController.openCreateModal());
  document.getElementById('account-btn').addEventListener('click', () => ProfileController.openPanel());
  document.getElementById('apikey-btn').addEventListener('click', openApiKeyModal);

  // Inicializar consola
  import('./commands/consoleUI.js').then(({ initConsole, toggleConsole }) => {
    initConsole();
    const sidebar = document.querySelector('.sidebar-bottom');
    const consoleBtn = document.createElement('button');
    consoleBtn.className = 'sidebar-btn';
    consoleBtn.innerHTML = '<i class="fa fa-terminal"></i> Console';
    consoleBtn.addEventListener('click', () => toggleConsole());
    sidebar.appendChild(consoleBtn);
  });

  eventBus.on('projectsUpdated', refreshAll);
  eventBus.on('projectSelected', (id) => { appState.set('selectedProjectId', id); refreshMain(); });
  eventBus.on('tasksUpdated', refreshMain);
  eventBus.on('membersUpdated', refreshMain);

  refreshAll();
}

function refreshAll() {
  const uid = appState.get('currentUserId');
  const projects = ProjectService.getForUser(uid);
  renderProjects(projects, uid, (id) => ProjectController.selectProject(id), null);
  refreshMain();
}

function refreshMain() {
  const uid = appState.get('currentUserId');
  const projectId = appState.get('selectedProjectId');
  const mainInner = document.getElementById('main-inner');
  if (!mainInner) return;

  if (!projectId) {
    mainInner.innerHTML = `
      <div class="welcome-screen">
        <i class="fa fa-rocket w-icon"></i>
        <h2>Welcome to Tacklo AI</h2>
        <p>Select a project from the sidebar or create a new one to get started.</p>
      </div>
    `;
    return;
  }

  const project = ProjectService.getById(projectId);
  if (!project) {
    appState.set('selectedProjectId', null);
    refreshMain();
    return;
  }

  const canEdit = ProjectService.canEdit(project, uid);
  const isOwner = ProjectService.isOwner(project, uid);
  const tasks = TaskService.getByProject(projectId);
  const role = ProjectService.getMemberRole(project, uid);

  mainInner.innerHTML = `
    <div class="main-header">
      <div class="main-header-left">
        <h1>${project.name} <span class="project-role-badge">${role}</span></h1>
      </div>
      <div class="main-header-actions">
        ${canEdit ? `<button class="btn-secondary" id="add-member-btn"><i class="fa fa-user-plus"></i> Add Member</button>` : ''}
        <button class="btn-primary" id="ai-help-btn"><i class="fa fa-robot"></i> AI Help</button>
      </div>
    </div>
    <div class="main-content">
      <section>
        <div class="section-header">
          <h2 class="section-title"><i class="fa fa-clipboard-list"></i> Tasks</h2>
          <div class="section-actions">
            ${canEdit ? `<button class="btn-secondary" id="new-task-manual-btn"><i class="fa fa-pen"></i> Manual</button>` : ''}
            <button class="btn-secondary" id="new-task-ai-btn"><i class="fa fa-robot"></i> Ask AI</button>
          </div>
        </div>
        <div id="tasks-container"></div>
      </section>
      <section>
        <div class="section-header">
          <h2 class="section-title"><i class="fa fa-users"></i> Team Members</h2>
          ${canEdit ? `<button class="btn-secondary" id="manage-members-btn"><i class="fa fa-gear"></i> Manage</button>` : ''}
        </div>
        <div id="members-container"></div>
      </section>
      <section>
        <div class="section-header">
          <h2 class="section-title"><i class="fa fa-calendar-alt"></i> Interactive Calendar</h2>
        </div>
        <div id="calendar-container"></div>
      </section>
    </div>
  `;

  if (canEdit) {
    document.getElementById('add-member-btn')?.addEventListener('click', () => MemberController.openAddMemberModal());
    document.getElementById('new-task-manual-btn')?.addEventListener('click', () => TaskController.openCreateModal());
    document.getElementById('manage-members-btn')?.addEventListener('click', () => {
      import('./views/memberManagementPanel.js').then(({ openMemberManagement }) => openMemberManagement(projectId));
    });
  }
  document.getElementById('ai-help-btn')?.addEventListener('click', () => ChatController.open());
  document.getElementById('new-task-ai-btn')?.addEventListener('click', () => ChatController.open('Help me create a task for this project'));

  renderTasks({
    tasks,
    project,
    currentUid: uid,
    canEdit,
    onMarkDone: (id) => TaskController.markDone(id),
    onDelete: (id) => TaskController.deleteTask(id),
    onEdit: (id) => TaskController.openEditModal(id)
  });

  renderMembers({
    project,
    canEdit,
    currentUid: uid,
    onRemove: (memberUid) => MemberController.removeMember(memberUid)
  });

  // Render calendar
  import('./views/calendarView.js').then(({ renderCalendar }) => {
    renderCalendar('calendar-container');
  });

  const projects = ProjectService.getForUser(uid);
  renderProjects(projects, uid, (id) => ProjectController.selectProject(id), null);
}

function openApiKeyModal() {
  const current = AiService.getApiKey();
  showModal(`
    <h2 class="modal-title"><i class="fa fa-key" style="color:var(--accent)"></i> OpenRouter API Key</h2>
    <p style="font-size:13px;color:var(--text-secondary);margin-bottom:18px;">
      Get your free API key at <a href="https://openrouter.ai" target="_blank" style="color:var(--accent)">openrouter.ai</a>.
      The key is stored locally in your browser.
    </p>
    ${current ? `<div class="apikey-current">Current key: ${current.slice(0, 12)}••••••••</div>` : ''}
    <div class="form-group">
      <label>API Key</label>
      <input type="password" id="apikey-input" placeholder="sk-or-..." value="${current || ''}" />
    </div>
    <div class="modal-footer">
      <button class="btn-secondary" id="apikey-cancel">Cancel</button>
      <button class="btn-primary" id="apikey-save">Save Key</button>
    </div>
  `);
  document.getElementById('apikey-cancel').addEventListener('click', closeModal);
  document.getElementById('apikey-save').addEventListener('click', () => {
    const key = document.getElementById('apikey-input').value.trim();
    AiService.setApiKey(key);
    closeModal();
    showToast(key ? 'API key saved!' : 'API key cleared.', 'success');
  });
}