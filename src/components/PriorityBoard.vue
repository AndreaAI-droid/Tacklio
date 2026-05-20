<template>
  <div class="priority-board">
    <div class="board-header">
      <h3>Task Board by Priority</h3>
      <button class="btn-primary" @click="$emit('addTask')">+ New Task</button>
    </div>
    <div class="board-columns">
      <div
        v-for="priority in priorities"
        :key="priority.value"
        class="board-column"
        :data-priority="priority.value"
        @dragover.prevent
        @drop="onDrop($event, priority.value)"
      >
        <div class="column-header" :style="{ backgroundColor: priority.color }">
          {{ priority.label }}
          <span class="task-count">{{ getTasksByPriority(priority.value).length }}</span>
        </div>
        <div class="column-tasks">
          <div
            v-for="task in getTasksByPriority(priority.value)"
            :key="task.id"
            class="task-card compact"
            draggable="true"
            @dragstart="onDragStart($event, task)"
          >
            <div class="task-title">{{ task.title }}</div>
            <div class="task-meta">
              <span><i class="fa fa-calendar"></i> {{ formatDate(task.due_date) }}</span>
              <span><i class="fa fa-user"></i> {{ getAssigneeName(task.assigned_to) }}</span>
            </div>
            <div class="task-actions">
              <button v-if="canMarkDone(task)" @click="$emit('markDone', task.id)" class="icon-btn" title="Mark done">
                <i class="fa fa-check-circle" :class="{ done: task.status === 'done' }"></i>
              </button>
              <button v-if="canEdit" @click="$emit('editTask', task)" class="icon-btn" title="Edit">
                <i class="fa fa-pen"></i>
              </button>
              <button v-if="canEdit" @click="$emit('deleteTask', task.id)" class="icon-btn" title="Delete">
                <i class="fa fa-trash"></i>
              </button>
            </div>
          </div>
          <div v-if="getTasksByPriority(priority.value).length === 0" class="empty-column">
            No tasks
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  tasks: Array,
  canEdit: Boolean,
  getAssigneeName: Function,
  canMarkDone: Function
})
const emit = defineEmits(['addTask', 'markDone', 'editTask', 'deleteTask', 'moveTask'])

const priorities = [
  { value: 1, label: 'CRÍTICO', color: '#e74c3c' },
  { value: 2, label: 'ALTO', color: '#e67e22' },
  { value: 3, label: 'MEDIO', color: '#f1c40f' },
  { value: 4, label: 'BAJO', color: '#2ecc71' },
  { value: 5, label: 'MUY BAJO', color: '#1abc9c' },
  { value: 6, label: 'TRIVIAL', color: '#3498db' },
  { value: 7, label: 'SIMPLE', color: '#95a5a6' }
]

let draggedTask = null

function getTasksByPriority(priority) {
  return props.tasks.filter(t => (t.priority || 4) === priority && t.status !== 'done')
}

function formatDate(dateStr) {
  if (!dateStr) return 'No date'
  return new Date(dateStr).toLocaleDateString()
}

function onDragStart(event, task) {
  draggedTask = task
  event.dataTransfer.effectAllowed = 'move'
}

function onDrop(event, newPriority) {
  event.preventDefault()
  if (draggedTask && draggedTask.priority !== newPriority) {
    emit('moveTask', draggedTask.id, newPriority)
  }
  draggedTask = null
}
</script>

<style scoped>
.priority-board {
  background: var(--bg-card);
  border-radius: var(--radius);
  padding: 16px;
}
.board-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}
.board-columns {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding-bottom: 8px;
}
.board-column {
  flex: 1;
  min-width: 240px;
  background: var(--bg-input);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
}
.column-header {
  padding: 12px;
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  font-weight: bold;
  color: white;
  display: flex;
  justify-content: space-between;
}
.task-count {
  background: rgba(0,0,0,0.3);
  border-radius: 20px;
  padding: 2px 8px;
  font-size: 12px;
}
.column-tasks {
  padding: 12px;
  flex: 1;
  min-height: 300px;
}
.task-card.compact {
  background: var(--bg-card);
  border-left: 4px solid;
  margin-bottom: 10px;
  padding: 10px;
  border-radius: var(--radius-xs);
}
.task-title {
  font-weight: 600;
  font-size: 13px;
}
.task-meta {
  font-size: 11px;
  color: var(--text-muted);
  margin: 6px 0;
  display: flex;
  gap: 8px;
}
.task-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
}
.icon-btn:hover {
  color: var(--accent);
}
.done {
  color: var(--accent-3);
}
.empty-column {
  text-align: center;
  color: var(--text-muted);
  padding: 20px;
  font-size: 12px;
}
.task-card.compact {
  cursor: grab;
}
.task-card.compact:active {
  cursor: grabbing;
}
</style>