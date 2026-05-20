<template>
  <div v-if="visible" class="modal-overlay" @click.self="close">
    <div class="modal-box">
      <h2 class="modal-title"><i class="fa fa-folder-plus"></i> {{ editMode ? 'Edit Project' : 'New Project' }}</h2>
      <div class="form-group">
        <label>Project Name</label>
        <input v-model="name" type="text" placeholder="My project" />
      </div>
      <div v-if="error" class="error-msg">{{ error }}</div>
      <div class="modal-footer">
        <button class="btn-secondary" @click="close">Cancel</button>
        <button class="btn-primary" @click="submit">{{ editMode ? 'Save' : 'Create' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
const props = defineProps({
  visible: Boolean,
  editMode: Boolean,
  initialName: String
})
const emit = defineEmits(['close', 'submit'])
const name = ref('')
const error = ref('')
watch(() => props.initialName, (val) => { name.value = val || '' }, { immediate: true })
function close() { emit('close') }
function submit() {
  if (!name.value.trim()) { error.value = 'Name required'; return }
  emit('submit', name.value.trim())
  close()
}
</script>