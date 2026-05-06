// StorageService – Repository pattern abstraction over localStorage
const StorageService = {
  get(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch { return false; }
  },
  remove(key) {
    localStorage.removeItem(key);
  },
  initStorage() {
    // Only seed if no users exist
    if (this.get('tacklo_users')) return;

    const demoUid = 'uid_demo001';
    const demoUser = { uid: demoUid, username: 'demo', email: 'demo@tacklo.ai', createdAt: Date.now() };
    this.set('tacklo_users', [demoUser]);

    const projId = 'proj_demo001';
    const project = {
      id: projId,
      name: 'My First Project',
      ownerId: demoUid,
      members: [{ uid: demoUid, role: 'owner' }],
      createdAt: Date.now()
    };
    this.set('tacklo_projects', [project]);

    const taskId = 'task_demo001';
    const task = {
      id: taskId,
      projectId: projId,
      title: 'Welcome to Tacklo AI!',
      description: 'This is your first task. You can edit or delete it, and ask the AI assistant for help.',
      dueDate: '',
      assignedTo: demoUid,
      status: 'pending',
      attachments: [],
      createdAt: Date.now()
    };
    this.set('tacklo_tasks', [task]);
    this.set('tacklo_apikey', '');
  }
};

export default StorageService;
