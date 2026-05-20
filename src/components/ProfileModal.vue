<template>
  <div v-if="visible" class="modal-overlay" @click.self="close">
    <div class="modal-box" style="max-width: 500px;">
      <h2 class="modal-title"><i class="fa fa-user-circle"></i> My Account</h2>
      <div class="profile-info">
        <p><strong>Username:</strong> {{ user?.user_metadata?.username || user?.email?.split('@')[0] }}</p>
        <p><strong>Email:</strong> {{ user?.email }}</p>
        <p><strong>Short UID:</strong> <code>{{ shortId || 'Loading...' }}</code></p>
        <p><strong>Full User ID:</strong> <small>{{ user?.id }}</small></p>
        <p><strong>Member since:</strong> {{ user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A' }}</p>
        <p><strong>App version:</strong> 1.0.0-beta</p>
      </div>

      <div class="profile-section">
        <h4>Terms & Conditions</h4>
        <p class="terms-text">By using Tacklo AI you agree to our <a href="#" @click.prevent="showTerms = true">Terms of Service</a> and Privacy Policy.</p>
      </div>

      <div class="profile-section">
        <h4>Support the project</h4>
        <a href="#" class="donate-btn" @click.prevent="$emit('donate')">
          <i class="fab fa-paypal"></i> Donate with PayPal
        </a>
      </div>

      <div class="modal-footer" style="justify-content: space-between;">
        <button class="btn-danger" @click="logout">Log Out</button>
        <button class="btn-secondary" @click="close">Close</button>
      </div>

      <div v-if="showTerms" class="modal-overlay" @click.self="showTerms = false">
        <div class="modal-box">
          <h3>Terms and Conditions</h3>
          <p>Tacklo AI is provided "as is". Use at your own risk.</p>
          <button class="btn-primary" @click="showTerms = false">Accept & Close</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../stores/authStore'
import { useRouter } from 'vue-router'
import { supabase } from '../services/supabaseClient'

const props = defineProps({
  visible: Boolean,
  user: Object
})
const emit = defineEmits(['close', 'logout', 'donate'])
const authStore = useAuthStore()
const router = useRouter()
const shortId = ref('')
const showTerms = ref(false)

async function loadShortId() {
  if (!props.user?.id) return
  const { data, error } = await supabase
    .from('profiles')
    .select('short_id')
    .eq('id', props.user.id)   // ✅ CORREGIDO: usar 'id', no 'user_id'
    .maybeSingle()
  if (!error && data) shortId.value = data.short_id
}

async function logout() {
  await authStore.logout()
  emit('logout')
  router.push('/login')
}
function close() { emit('close') }

onMounted(() => loadShortId())
</script>


<style scoped>
.profile-info p {
  margin: 8px 0;
}
.profile-section {
  margin-top: 20px;
  border-top: 1px solid var(--border);
  padding-top: 12px;
}
.profile-section h4 {
  font-size: 14px;
  margin-bottom: 8px;
}
.terms-text {
  font-size: 12px;
  color: var(--text-secondary);
}
.donate-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #ffc439;
  color: #000;
  padding: 8px 16px;
  border-radius: 20px;
  text-decoration: none;
  font-weight: bold;
  margin-top: 8px;
}
.donate-btn:hover {
  background: #ffb300;
}
</style>



