export async function helpCommand(args, context) {
  const commandsList = [
    { cmd: "/help", desc: "Show this help message" },
    { cmd: "/project create <name>", desc: "Create a new project (you become owner)" },
    { cmd: "/project delete <name>", desc: "Delete a project (owner only)" },
    { cmd: "/project archive <name>", desc: "Archive a project" },
    { cmd: "/project reactivate <name>", desc: "Reactivate an archived project" },
    { cmd: "/project rename <newName>", desc: "Rename current project (owner/co-owner)" },
    { cmd: "/project members", desc: "List all members of current project" },
    { cmd: "/project stats", desc: "Show project statistics (tasks by priority, etc.)" },
    { cmd: "/task add <title> -d <desc> -due YYYY-MM-DD -a @user -p <1-7>", desc: "Add a task (priority: 1=CRÍTICO ... 7=SIMPLE, default 4)" },
    { cmd: "/task list [pending|done|all]", desc: "List tasks filtered by status" },
    { cmd: "/task complete <taskId>", desc: "Mark a task as done" },
    { cmd: "/task delete <taskId>", desc: "Delete a task (owner/co-owner)" },
    { cmd: "/task priority <taskId> <1-7>", desc: "Change priority of a task" },
    { cmd: "/task assign <taskId> @user", desc: "Reassign task to another member" },
    { cmd: "/task subtask add <taskId> <text>", desc: "Add a subtask to a task" },
    { cmd: "/member add <username> to <project> as <role>", desc: "Add member (role: member/co-owner)" },
    { cmd: "/member remove <username> from <project>", desc: "Remove a member (owner/co-owner)" },
    { cmd: "/user theme <dark|light>", desc: "Switch interface theme" },
    { cmd: "/user background <url>", desc: "Set a background image URL" },
    { cmd: "/user info", desc: "Show your account details" },
    { cmd: "/board priority <1-7>", desc: "Filter board by priority (temporary)" },
    { cmd: "/export", desc: "Export all your data to JSON file" }
  ]

  const maxCmdLen = Math.max(...commandsList.map(c => c.cmd.length))
  let html = '<div style="font-family: monospace;">'
  html += '<h3 style="color: var(--accent); margin-bottom: 16px;">📋 Available Commands</h3>'
  for (const c of commandsList) {
    const padding = ' '.repeat(maxCmdLen - c.cmd.length)
    html += `<div style="margin-bottom: 6px;"><code style="color: var(--accent);">${c.cmd}</code>${padding}  <span style="color: #2ecc71;">➜</span> ${c.desc}</div>`
  }
  html += '<p style="margin-top: 16px; color: var(--text-muted);">💡 Tip: Use <strong style="color: var(--accent-3);">Ctrl+K</strong> to open console anytime.</p>'
  html += '</div>'
  return { html, text: html.replace(/<[^>]*>/g, '') }  // fallback texto plano
}