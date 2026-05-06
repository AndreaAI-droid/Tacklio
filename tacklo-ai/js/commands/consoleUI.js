// js/commands/consoleUI.js
import { CommandParser } from './commandParser.js';
import { CommandExecutor } from './commandExecutor.js';

let consoleElement = null;
let isOpen = false;

export function initConsole() {
  if (consoleElement) return;
  consoleElement = document.createElement('div');
  consoleElement.id = 'command-console';
  consoleElement.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 600px;
    max-width: calc(100vw - 40px);
    height: 480px;
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    box-shadow: var(--shadow);
    z-index: 1001;
    display: none;
    flex-direction: column;
    font-family: monospace;
    font-size: 13px;
  `;
  consoleElement.innerHTML = `
    <div style="padding: 12px 16px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; background: var(--bg-sidebar); border-radius: var(--radius) var(--radius) 0 0; font-weight: bold;">
      <span><i class="fa fa-terminal"></i> Command Console</span>
      <button id="console-close" style="background:none; border:none; color:var(--text-secondary); cursor:pointer; font-size: 16px;"><i class="fa fa-times"></i></button>
    </div>
    <div id="console-output" style="flex:1; overflow-y: auto; padding: 12px; background: var(--bg-primary); white-space: pre-wrap; font-family: monospace; font-size: 13px; line-height: 1.5;"></div>
    <div style="padding: 12px; border-top: 1px solid var(--border); display: flex; align-items: center; gap: 8px;">
      <span style="color:var(--accent); font-weight: bold;">$></span>
      <input type="text" id="console-input" style="flex:1; background: transparent; border: none; outline: none; color: var(--text-primary); font-family: monospace; font-size: 13px; padding: 8px 0;" placeholder="Type a command... (e.g., /help)" />
    </div>
  `;
  document.body.appendChild(consoleElement);
  document.getElementById('console-close').addEventListener('click', () => toggleConsole(false));
  const input = document.getElementById('console-input');
  input.addEventListener('keydown', async (e) => {
    if (e.key === 'Enter') {
      const cmd = input.value.trim();
      if (!cmd) return;
      addConsoleLine(`> ${cmd}`);
      input.value = '';
      const parsed = CommandParser.parse(cmd);
      if (!parsed) {
        addConsoleLine('Not a command. Use /');
        return;
      }
      const result = await CommandExecutor.execute(parsed.cmd, parsed.args);
      if (result.error) addConsoleLine(`❌ ${result.error}`);
      else addConsoleLine(result.text);
      if (result.calendarEvent) { }
      const output = document.getElementById('console-output');
      output.scrollTop = output.scrollHeight;
    }
  });
}

function addConsoleLine(text) {
  const output = document.getElementById('console-output');
  const line = document.createElement('div');
  line.style.marginBottom = '6px';
  line.style.borderBottom = '1px solid var(--border-light)';
  line.style.paddingBottom = '4px';
  line.textContent = text;
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

export function toggleConsole(open) {
  if (!consoleElement) initConsole();
  isOpen = open !== undefined ? open : !isOpen;
  consoleElement.style.display = isOpen ? 'flex' : 'none';
  if (isOpen) setTimeout(() => document.getElementById('console-input')?.focus(), 100);
}