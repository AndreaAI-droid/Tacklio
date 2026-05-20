<template>
  <div v-if="visible" class="modal-overlay" @click.self="close">
    <div class="modal-box">
      <h2 class="modal-title">{{ task ? 'Edit Task' : 'New Task' }}</h2>
      <div class="form-group">
        <label>Title *</label>
        <input v-model="form.title" type="text" />
      </div>
      <div class="form-group">
        <label>Description</label>
        <textarea v-model="form.description" rows="3"></textarea>
      </div>
      <div class="form-group">
        <label>Subtasks (one per line)</label>
        <textarea v-model="subtasksText" rows="2"></textarea>
      </div>
      <div class="form-group">
        <label>Due Date</label>
        <input type="date" v-model="form.due_date" />
      </div>
      <div class="form-group">
        <label>Priority</label>
        <select v-model="form.priority">
          <option v-for="p in priorities" :key="p.value" :value="p.value">
            {{ p.label }}
          </option>
        </select>
      </div>
      <div class="form-group">
        <label>Assigned To</label>
        <select v-model="form.assigned_to">
          <option value="">Unassigned</option>
          <option v-for="m in members" :key="m.uid" :value="m.uid">
            {{ m.username }}
          </option>
        </select>
      </div>
      <div v-if="error" class="error-msg">{{ error }}</div>
      <div class="modal-footer">
        <button class="btn-secondary" @click="close">Cancel</button>
        <button class="btn-primary" @click="submit">{{ task ? 'Save' : 'Create' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  visible: Boolean,
  task: Object,
  members: Array
})
const emit = defineEmits(['close', 'submit'])

const priorities = [
  { value: 1, label: 'CRÍTICO' },
  { value: 2, label: 'ALTO' },
  { value: 3, label: 'MEDIO' },
  { value: 4, label: 'BAJO' },
  { value: 5, label: 'MUY BAJO' },
  { value: 6, label: 'TRIVIAL' },
  { value: 7, label: 'SIMPLE' }
]

const form = ref({
  title: '',
  description: '',
  due_date: '',
  assigned_to: '',
  priority: 4  // default BAJO
})
const subtasksText = ref('')
const error = ref('')

watch(() => props.task, (t) => {
  if (t) {
    form.value = {
      title: t.title,
      description: t.description || '',
      due_date: t.due_date || '',
      assigned_to: t.assigned_to || '',
      priority: t.priority ?? 4
    }
    subtasksText.value = (t.subtasks || []).map(st => st.text).join('\n')
  } else {
    form.value = {
      title: '',
      description: '',
      due_date: '',
      assigned_to: '',
      priority: 4
    }
    subtasksText.value = ''
  }
}, { immediate: true })

function close() { emit('close') }
function submit() {
  if (!form.value.title.trim()) {
    error.value = 'Title is required'
    return
  }
  const subtasks = subtasksText.value.split('\n').filter(l => l.trim()).map(text => ({ text: text.trim(), completed: false }))
  emit('submit', { ...form.value, subtasks })
  close()
}
</script>