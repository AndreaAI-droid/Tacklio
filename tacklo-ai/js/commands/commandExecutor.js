// js/commands/commandExecutor.js
import ProjectService from '../services/projectService.js';
import TaskService from '../services/taskService.js';
import AuthService from '../services/authService.js';
import { appState } from '../core/state.js';
import { eventBus } from '../core/eventBus.js';
import { showToast } from '../utils/helpers.js';

export class CommandExecutor {
  static async execute(cmd, args, context = {}) {
    const uid = appState.get('currentUserId');
    const currentProjectId = appState.get('selectedProjectId');

    switch (cmd) {
      case 'help':
        return this.help(args);
      case 'project':
        return this.project(args, uid);
      case 'task':
        return this.task(args, uid, currentProjectId);
      case 'member':
        return this.member(args, uid);
      case 'calendar':
        return this.calendar(args);
      case 'create':
        return this.createHomework(args, uid, currentProjectId);
      case 'delete':
        return this.deleteHomework(args, uid, currentProjectId);
      case 'view':
        return this.viewProject(args, uid);
      default:
        return { error: `Unknown command: ${cmd}. Type /help` };
    }
  }

  static help() {
    const commands = [
      { cmd: "/help", desc: "Show this help message with command descriptions" },
      { cmd: "/project create <name> [description]", desc: "Create a new project (you become owner)" },
      { cmd: "/project delete <name>", desc: "Delete a project permanently (owner only)" },
      { cmd: "/project archive <name>", desc: "Archive a project (hide from active list)" },
      { cmd: "/project reactivate <name>", desc: "Reactivate an archived project" },
      { cmd: "/task add <title> -p <project> -d <desc> -due <YYYY-MM-DD> -a @user", desc: "Add a task to a project (flags optional)" },
      { cmd: "/task complete <taskId>", desc: "Mark a task as completed (asks confirmation)" },
      { cmd: "/task delete <taskId>", desc: "Delete a task (owner/co-owner only)" },
      { cmd: "/task subtask add <taskId> <text>", desc: "Add a subtask to an existing task" },
      { cmd: "/member add <email/username> to <project> as <role>", desc: "Add a member (role: member/co-owner)" },
      { cmd: "/member remove <email/username> from <project>", desc: "Remove a member from project" },
      { cmd: "/calendar view [year|month|week|day] [date]", desc: "Switch calendar view" },
      { cmd: "/calendar goto <YYYY-MM-DD>", desc: "Jump calendar to specific date" },
      { cmd: "/create homework for <year>,<month>,<day>,<title>,<description>", desc: "Create task for specific day" },
      { cmd: "/create homework for <year>,<month>,<title>,<description>", desc: "Create tasks for whole month (no day)" },
      { cmd: "/create homework for <year>,<title>,<description>", desc: "Create tasks for whole year (no month/day)" },
      { cmd: "/delete homework for <year>,<month>,<day> confirm", desc: "Delete task for specific day" },
      { cmd: "/delete homework for <year>,<month> confirm", desc: "Delete all tasks of a month" },
      { cmd: "/delete homework for <year> confirm", desc: "Delete all tasks of a year" },
      { cmd: "/view project <name> members all", desc: "Show all members of a project" },
      { cmd: "/view project <name> members members", desc: "Show only members (role member)" },
      { cmd: "/view project <name> members co-owners", desc: "Show only co-owners" }
    ];
    const maxCmdLen = Math.max(...commands.map(c => c.cmd.length));
    const lines = commands.map(c => {
      const padding = ' '.repeat(maxCmdLen - c.cmd.length);
      return `${c.cmd}${padding}  -  ${c.desc}`;
    });
    const header = "===== TACKLO AI COMMAND LIST =====\n";
    const footer = "\nTip: Use these commands in console or chat (with / prefix)";
    return { text: header + lines.join('\n') + footer, isHelp: true };
  }

  static async project(args, uid) {
    if (args.length < 2) return { error: 'Usage: /project <action> <name>' };
    const action = args[0];
    const name = args.slice(1).join(' ');
    if (action === 'create') {
      const project = ProjectService.create(name, uid);
      appState.set('selectedProjectId', project.id);
      eventBus.emit('projectsUpdated');
      return { text: `✅ Project "${name}" created.` };
    }
    if (action === 'delete') {
      const project = ProjectService.getAll().find(p => p.name === name && p.ownerId === uid);
      if (!project) return { error: 'Project not found or you are not owner.' };
      if (confirm(`Delete project "${name}" permanently?`)) {
        TaskService.deleteByProject(project.id);
        ProjectService.delete(project.id);
        if (appState.get('selectedProjectId') === project.id) appState.set('selectedProjectId', null);
        eventBus.emit('projectsUpdated');
        return { text: `🗑 Project "${name}" deleted.` };
      }
      return { text: 'Deletion cancelled.' };
    }
    if (action === 'archive') {
      const project = ProjectService.getAll().find(p => p.name === name && (p.ownerId === uid || ProjectService.canEdit(p, uid)));
      if (!project) return { error: 'Project not found or no permission.' };
      ProjectService.archive(project.id);
      eventBus.emit('projectsUpdated');
      return { text: `📦 Project "${name}" archived.` };
    }
    if (action === 'reactivate') {
      const project = ProjectService.getAll().find(p => p.name === name && p.status === 'archived' && (p.ownerId === uid || ProjectService.canEdit(p, uid)));
      if (!project) return { error: 'Archived project not found or no permission.' };
      ProjectService.reactivate(project.id);
      eventBus.emit('projectsUpdated');
      return { text: `🔄 Project "${name}" reactivated.` };
    }
    return { error: 'Invalid project action.' };
  }

  static async task(args, uid, currentProjectId) {
    if (args.length < 2) return { error: 'Usage: /task <action> ...' };
    const action = args[0];
    if (action === 'add') {
      let title = '';
      let projectName = null;
      let desc = '';
      let dueDate = '';
      let assignedTo = '';
      for (let i = 1; i < args.length; i++) {
        if (args[i] === '-p' && args[i+1]) { projectName = args[++i]; continue; }
        if (args[i] === '-d' && args[i+1]) { desc = args[++i]; continue; }
        if (args[i] === '-due' && args[i+1]) { dueDate = args[++i]; continue; }
        if (args[i] === '-a' && args[i+1]) { assignedTo = args[++i]; continue; }
        if (!title) title = args[i];
        else title += ' ' + args[i];
      }
      let projectId = currentProjectId;
      if (projectName) {
        const proj = ProjectService.getAll().find(p => p.name === projectName && p.members.some(m => m.uid === uid));
        if (!proj) return { error: `Project "${projectName}" not found or you are not a member.` };
        projectId = proj.id;
      }
      if (!projectId) return { error: 'No project selected. Use -p flag or select a project.' };
      let assigneeUid = '';
      if (assignedTo.startsWith('@')) assignedTo = assignedTo.slice(1);
      const user = AuthService.getUserByEmailOrName(assignedTo);
      if (assignedTo && !user) return { error: `User "${assignedTo}" not found.` };
      assigneeUid = user?.uid || '';
      const task = TaskService.create({ projectId, title, description: desc, dueDate, assignedTo: assigneeUid });
      eventBus.emit('tasksUpdated');
      return { text: `✅ Task "${title}" created (ID: ${task.id})` };
    }
    if (action === 'complete') {
      const taskId = args[1];
      const task = TaskService._getAll().find(t => t.id === taskId);
      if (!task) return { error: 'Task not found.' };
      const project = ProjectService.getById(task.projectId);
      const canEdit = ProjectService.canEdit(project, uid);
      const isAssignee = task.assignedTo === uid;
      if (!canEdit && !isAssignee) return { error: 'Permission denied.' };
      if (confirm(`Mark task "${task.title}" as done?`)) {
        TaskService.update(taskId, { status: 'done' });
        eventBus.emit('tasksUpdated');
        return { text: `✅ Task "${task.title}" completed.` };
      }
      return { text: 'Cancelled.' };
    }
    if (action === 'delete') {
      const taskId = args[1];
      const task = TaskService._getAll().find(t => t.id === taskId);
      if (!task) return { error: 'Task not found.' };
      const project = ProjectService.getById(task.projectId);
      if (!ProjectService.canEdit(project, uid)) return { error: 'Only owners/co-owners can delete tasks.' };
      if (confirm(`Delete task "${task.title}" permanently?`)) {
        TaskService.delete(taskId);
        eventBus.emit('tasksUpdated');
        return { text: `🗑 Task "${task.title}" deleted.` };
      }
      return { text: 'Cancelled.' };
    }
    if (action === 'subtask' && args[1] === 'add') {
      const taskId = args[2];
      const subtaskText = args.slice(3).join(' ');
      if (!taskId || !subtaskText) return { error: 'Usage: /task subtask add <taskId> <text>' };
      const task = TaskService._getAll().find(t => t.id === taskId);
      if (!task) return { error: 'Task not found.' };
      const project = ProjectService.getById(task.projectId);
      if (!ProjectService.canEdit(project, uid) && task.assignedTo !== uid) return { error: 'Permission denied.' };
      const updated = TaskService.addSubtask(taskId, subtaskText);
      eventBus.emit('tasksUpdated');
      return { text: `📝 Subtask added to "${task.title}"` };
    }
    return { error: 'Invalid task action.' };
  }

  static async member(args, uid) {
    if (args.length < 4) return { error: 'Usage: /member add|remove ...' };
    const action = args[0];
    const identifier = args[1];
    const direction = args[2];
    const projectName = args.slice(3).join(' ');
    const project = ProjectService.getAll().find(p => p.name === projectName && p.members.some(m => m.uid === uid));
    if (!project) return { error: `Project "${projectName}" not found or you are not a member.` };
    const targetUser = AuthService.getUserByEmailOrName(identifier);
    if (!targetUser) return { error: `User "${identifier}" not found.` };
    if (action === 'add') {
      const role = args[args.length-1] === 'co-owner' ? 'co-owner' : 'member';
      const result = ProjectService.addMember(project.id, targetUser.uid, role);
      if (result.error) return { error: result.error };
      eventBus.emit('membersUpdated');
      return { text: `👥 ${targetUser.username} added as ${role}.` };
    }
    if (action === 'remove') {
      if (!ProjectService.canEdit(project, uid)) return { error: 'Only owners/co-owners can remove members.' };
      const member = project.members.find(m => m.uid === targetUser.uid);
      if (!member) return { error: 'User not a member.' };
      if (member.role === 'owner') return { error: 'Cannot remove owner.' };
      if (confirm(`Remove ${targetUser.username} (${member.role}) from project?`)) {
        ProjectService.removeMember(project.id, targetUser.uid);
        eventBus.emit('membersUpdated');
        return { text: `👋 ${targetUser.username} removed.` };
      }
      return { text: 'Cancelled.' };
    }
    return { error: 'Invalid member action.' };
  }

  static async calendar(args) {
    const action = args[0];
    const param = args[1];
    if (action === 'view') {
      eventBus.emit('calendarViewChange', { view: param, date: param === 'year' ? new Date().getFullYear() : param });
      return { text: `📅 Switching to ${param} view...`, calendarEvent: true };
    }
    if (action === 'goto') {
      eventBus.emit('calendarGoToDate', { date: param });
      return { text: `📅 Jumping to ${param}`, calendarEvent: true };
    }
    return { error: 'Usage: /calendar view [year|month|week|day] or /calendar goto YYYY-MM-DD' };
  }

  static async createHomework(args, uid, currentProjectId) {
    if (args[0] !== 'homework' || args[1] !== 'for') return { error: 'Usage: /create homework for ...' };
    const rest = args.slice(2).join(' ').split(',');
    if (rest.length < 3) return { error: 'Invalid format. Use commas: year,month,day,title,desc' };
    let year, month, day, title, desc;
    if (rest.length === 5) {
      [year, month, day, title, desc] = rest.map(s => s.trim());
    } else if (rest.length === 4) {
      [year, month, title, desc] = rest.map(s => s.trim());
      day = null;
    } else if (rest.length === 3) {
      [year, title, desc] = rest.map(s => s.trim());
      month = null; day = null;
    } else return { error: 'Expected 3,4 or 5 comma-separated values.' };
    const dueDate = (year && month && day) ? `${year}-${month.padStart(2,'0')}-${day.padStart(2,'0')}` : '';
    const projectId = currentProjectId;
    if (!projectId) return { error: 'No project selected.' };
    TaskService.create({ projectId, title, description: desc, dueDate, assignedTo: '' });
    eventBus.emit('tasksUpdated');
    const period = dueDate ? `on ${dueDate}` : (month ? `in month ${month}/${year}` : `in year ${year}`);
    return { text: `✅ Homework "${title}" created for ${period}.` };
  }

  static async deleteHomework(args, uid, currentProjectId) {
    if (args[0] !== 'homework' || args[1] !== 'for') return { error: 'Usage: /delete homework for ... confirm' };
    const rest = args.slice(2).join(' ').split(',');
    let year, month, day;
    if (rest.length === 3 && rest[2] === 'confirm') {
      [year, month, day] = rest;
      day = null;
    } else if (rest.length === 4 && rest[3] === 'confirm') {
      [year, month, day, confirmFlag] = rest;
    } else if (rest.length === 2 && rest[1] === 'confirm') {
      [year, confirmFlag] = rest;
      month = day = null;
    } else return { error: 'Invalid. Example: /delete homework for 2025,3,15 confirm' };
    const projectId = currentProjectId;
    if (!projectId) return { error: 'No project selected.' };
    let tasksToDelete = TaskService.getByProject(projectId);
    if (year && month && day) {
      const targetDate = `${year}-${month.padStart(2,'0')}-${day.padStart(2,'0')}`;
      tasksToDelete = tasksToDelete.filter(t => t.dueDate === targetDate);
    } else if (year && month) {
      tasksToDelete = tasksToDelete.filter(t => t.dueDate && t.dueDate.startsWith(`${year}-${month.padStart(2,'0')}`));
    } else if (year) {
      tasksToDelete = tasksToDelete.filter(t => t.dueDate && t.dueDate.startsWith(`${year}-`));
    }
    if (tasksToDelete.length === 0) return { text: 'No tasks found for that period.' };
    const msg = `Found ${tasksToDelete.length} task(s). Delete all?`;
    if (confirm(msg)) {
      tasksToDelete.forEach(t => TaskService.delete(t.id));
      eventBus.emit('tasksUpdated');
      return { text: `🗑 Deleted ${tasksToDelete.length} homework(s).` };
    }
    return { text: 'Cancelled.' };
  }

  static async viewProject(args, uid) {
    if (args[0] !== 'project' || args.length < 4) return { error: 'Usage: /view project <name> members all|members|co-owners' };
    const projectName = args[1];
    const mode = args[3];
    const project = ProjectService.getAll().find(p => p.name === projectName && p.members.some(m => m.uid === uid));
    if (!project) return { error: `Project "${projectName}" not accessible.` };
    let membersList = project.members;
    if (mode === 'members') membersList = membersList.filter(m => m.role === 'member');
    else if (mode === 'co-owners') membersList = membersList.filter(m => m.role === 'co-owner');
    const users = membersList.map(m => {
      const u = AuthService.getUserById(m.uid);
      return `${u?.username || m.uid} (${m.role})`;
    }).join('\n');
    return { text: `Members of ${projectName}:\n${users || 'None'}` };
  }
}