<template>
  <div class="main-header">
    <div class="main-header-left">
      <h1>{{ projectName }} <span class="project-role-badge">{{ role }}</span></h1>
    </div>
    <div class="main-header-actions">
      <button v-if="canEdit" class="btn-secondary" @click="$emit('addMember')">
        <i class="fa fa-user-plus"></i> Add Member
      </button>
      <button class="btn-primary" @click="$emit('newTaskManual')">
        <i class="fa fa-pen"></i> New Task
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  projectName: String,
  role: String,
  canEdit: Boolean
})
defineEmits(['addMember', 'newTaskManual'])
</script>