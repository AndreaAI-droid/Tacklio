<template>
  <div class="task-card" :class="{ done: task.status === 'done' }">
    <div class="task-card-header">
      <div class="task-card-title">{{ task.title }}</div>
      <div class="task-card-actions">
        <span class="task-status-badge" :class="task.status === 'done' ? 'done' : 'pending'">
          {{ task.status === 'done' ? '✓ Done' : 'Pending' }}
        </span>
        <button v-if="canMarkDone" class="task-action-btn done-btn" @click="$emit('markDone')">
          <i class="fa fa-check"></i> Done
        </button>
        <button v-if="canEdit" class="task-action-btn edit-btn" @click="$emit('edit')">
          <i class="fa fa-pen"></i> Edit
        </button>
        <button v-if="canEdit" class="task-action-btn delete-btn" @click="$emit('delete')">
          <i class="fa fa-trash"></i> Delete
        </button>
      </div>
    </div>
    <div v-if="task.description" class="task-card-desc">{{ task.description }}</div>
    <div v-if="task.subtasks && task.subtasks.length" class="task-subtasks">
      <label v-for="(st, idx) in task.subtasks" :key="idx" style="display:block; font-size:12px;">
        <input type="checkbox" :checked="st.completed" @change="$emit('toggleSubtask', idx)" />
        {{ st.text }}
      </label>
    </div>
    <div class="task-card-meta">
      <span class="task-meta-item"><i class="fa fa-user"></i> {{ assigneeName }}</span>
      <span v-if="task.due_date" class="task-meta-item">
        <i class="fa fa-calendar"></i> {{ formatDate(task.due_date) }}
      </span>
    </div>
    <div v-if="task.attachments && task.attachments.length" class="task-attachments">
      <a v-for="(a, idx) in task.attachments" :key="idx" :href="a.url" target="_blank" class="task-attachment-pill">
        <i class="fa fa-paperclip"></i> {{ a.name || 'Link' }}
      </a>
    </div>
  </div>
</template>

<script setup>
import { formatDate } from '../utils/helpers'

defineProps({
  task: Object,
  assigneeName: String,
  canEdit: Boolean,
  canMarkDone: Boolean
})
defineEmits(['markDone', 'edit', 'delete', 'toggleSubtask'])
</script>