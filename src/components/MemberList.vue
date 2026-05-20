<template>
  <div class="members-grid">
    <div v-for="member in members" :key="member.uid" class="member-chip">
      <div class="member-avatar">{{ initials(member.username) }}</div>
      <span class="member-chip-name">{{ member.username }}</span>
      <span class="member-chip-role">{{ member.role }}</span>
      <button v-if="canRemove(member)" class="member-chip-remove" @click="$emit('remove', member.uid)">
        <i class="fa fa-xmark"></i>
      </button>
    </div>
    <div v-if="members.length === 0" class="empty-members">No members yet.</div>
  </div>
</template>

<script setup>
import { initials } from '../utils/helpers'

const props = defineProps({
  members: Array,
  currentUserId: String,
  isOwner: Boolean
})
const emit = defineEmits(['remove'])

function canRemove(member) {
  if (member.uid === props.currentUserId) return false
  if (member.role === 'owner') return false
  return props.isOwner
}
</script>

<style scoped>
.empty-members {
  color: var(--text-muted);
  font-size: 13px;
  padding: 12px;
  text-align: center;
}
</style>