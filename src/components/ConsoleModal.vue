<template>
  <div v-if="visible" class="modal-overlay" @click.self="close">
    <div class="modal-box console-box" style="max-width: 850px; width: 90vw; height: 80vh;">
      <div class="console-header">
        <span><i class="fa fa-terminal"></i> Command Console</span>
        <button @click="close" class="modal-close"><i class="fa fa-times"></i></button>
      </div>
      <div ref="outputRef" class="console-output">
        <div v-for="line in history" :key="line.id" class="console-line" v-html="line.text"></div>
      </div>
      <div class="console-input-area">
        <span class="prompt">$></span>
        <input v-model="currentCommand" @keydown.enter="execute" type="text" placeholder="Type /help" autofocus />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { executeCommand } from '../commands/CommandRegistry'
import { useAuthStore } from '../stores/authStore'
import { useProjectStore } from '../stores/projectStore'
import { useTaskStore } from '../stores/taskStore'
import { useThemeStore } from '../stores/themeStore'
import { supabase } from '../services/supabaseClient'
import { showToast } from '../utils/helpers'

const visible = ref(false)
const currentCommand = ref('')
const history = ref([])
const outputRef = ref(null)

const authStore = useAuthStore()
const projectStore = useProjectStore()
const taskStore = useTaskStore()
const themeStore = useThemeStore()

function open() { visible.value = true; setTimeout(() => document.querySelector('.console-input-area input')?.focus(), 50) }
function close() { visible.value = false }

async function execute() {
  const cmdLine = currentCommand.value.trim()
  if (!cmdLine) return
  addLine(`> ${cmdLine}`)
  currentCommand.value = ''

  if (!cmdLine.startsWith('/')) {
    addLine('Not a command. Use /help')
    return
  }
  const parts = cmdLine.slice(1).match(/(?:[^\s"]+|"[^"]*")+/g) || []
  const cmd = parts[0].toLowerCase()
  const args = parts.slice(1).map(a => a.replace(/^"(.*)"$/, '$1'))

  const context = {
    userId: authStore.user?.id,
    selectedProjectId: projectStore.selectedProjectId,
    projectStore,
    taskStore,
    themeStore,
    supabase,
    authStore,
    toast: showToast
  }

  const result = await executeCommand(cmd, args, context)
  if (result.error) addLine(`❌ ${result.error}`)
  else if (result.html) addLine(result.html, true)
  else addLine(result.text || 'Command executed.')

  await nextTick(() => { if (outputRef.value) outputRef.value.scrollTop = outputRef.value.scrollHeight })
}

function addLine(text, isHtml = false) {
  history.value.push({ id: Date.now() + Math.random(), text: isHtml ? text : escapeHtml(text) })
  if (history.value.length > 500) history.value.shift()
}
function escapeHtml(str) { return str.replace(/[&<>]/g, function(m) { if (m === '&') return '&amp;'; if (m === '<') return '&lt;'; if (m === '>') return '&gt;'; return m; }).replace(/\n/g, '<br>') }

defineExpose({ open, close })
</script>

<style scoped>
.console-box {
  display: flex;
  flex-direction: column;
  padding: 0;
  background: var(--bg-card);
}
.console-header {
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  font-weight: bold;
  background: var(--bg-sidebar);
  border-radius: var(--radius) var(--radius) 0 0;
}
.console-output {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  font-family: monospace;
  font-size: 13px;
  background: var(--bg-primary);
  line-height: 1.5;
}
.console-line {
  margin-bottom: 8px;
  border-bottom: 1px solid var(--border-light);
  padding-bottom: 4px;
}
.console-input-area {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--border);
  background: var(--bg-card);
  align-items: center;
}
.console-input-area input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text-primary);
  font-family: monospace;
  font-size: 14px;
}
.prompt {
  color: var(--accent);
  font-weight: bold;
}
</style>