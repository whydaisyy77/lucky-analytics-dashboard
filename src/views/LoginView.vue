<template>
  <div class="login-page">
    <div class="bg-grid"></div>
    <div class="bg-gradient"></div>

    <div class="login-container">
      <div class="login-brand">
        <div class="brand-logo">
          <svg width="40" height="40" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="#22c55e" fill-opacity="0.15"/>
            <circle cx="16" cy="16" r="10" fill="none" stroke="#22c55e" stroke-width="1.5"/>
            <path d="M10 20 L16 10 L22 20" fill="none" stroke="#22c55e" stroke-width="1.5" stroke-linejoin="round"/>
            <line x1="11" y1="17" x2="21" y2="17" stroke="#22c55e" stroke-width="1.5"/>
          </svg>
        </div>
        <div>
          <div class="brand-name">Lucky Analytics</div>
          <div class="brand-sub">iGaming Intelligence Platform</div>
        </div>
      </div>

      <div class="login-card glass-card">
        <div class="card-header">
          <h1>Welcome back</h1>
          <p>Sign in to your analytics dashboard</p>
        </div>

        <form @submit.prevent="handleLogin" class="login-form">
          <div class="field-group">
            <label>Email address</label>
            <div class="input-wrap" :class="{ focused: focusEmail, error: errors.email }">
              <Mail :size="16" class="input-icon" />
              <input
                v-model="form.email"
                type="email"
                placeholder="admin@luckyanalytics.io"
                @focus="focusEmail = true"
                @blur="focusEmail = false"
              />
            </div>
            <span v-if="errors.email" class="field-error">{{ errors.email }}</span>
          </div>

          <div class="field-group">
            <div class="label-row">
              <label>Password</label>
              <a href="#" class="forgot-link">Forgot password?</a>
            </div>
            <div class="input-wrap" :class="{ focused: focusPass, error: errors.password }">
              <Lock :size="16" class="input-icon" />
              <input
                v-model="form.password"
                :type="showPass ? 'text' : 'password'"
                placeholder="Enter your password"
                @focus="focusPass = true"
                @blur="focusPass = false"
              />
              <button type="button" @click="showPass = !showPass" class="eye-btn">
                <Eye v-if="!showPass" :size="16" />
                <EyeOff v-else :size="16" />
              </button>
            </div>
            <span v-if="errors.password" class="field-error">{{ errors.password }}</span>
          </div>

          <div class="demo-hint">
            <Info :size="13" />
            Use any email + any password to sign in
          </div>

          <button type="submit" class="login-btn" :disabled="loading">
            <Loader2 v-if="loading" :size="18" class="spin" />
            <span v-else>Sign in</span>
            <ArrowRight v-if="!loading" :size="18" />
          </button>
        </form>

        <div class="login-footer">
          <Shield :size="12" />
          <span>Secured with enterprise-grade encryption</span>
        </div>
      </div>

      <div class="stats-preview">
        <div v-for="s in previewStats" :key="s.label" class="preview-stat">
          <div class="preview-value" :style="{ color: s.color }">{{ s.value }}</div>
          <div class="preview-label">{{ s.label }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, Shield, Info } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import { useToast } from '@/composables/useToast'

const router = useRouter()
const auth = useAuthStore()
const app = useAppStore()
const toast = useToast()

const form = reactive({ email: '', password: '' })
const errors = reactive({ email: '', password: '' })
const loading = ref(false)
const showPass = ref(false)
const focusEmail = ref(false)
const focusPass = ref(false)

const previewStats = [
  { value: '128K+', label: 'Active Players', color: '#22c55e' },
  { value: '$1.25M', label: 'Monthly Deposits', color: '#3b82f6' },
  { value: '98.9%', label: 'Uptime SLA', color: '#a855f7' }
]

async function handleLogin() {
  errors.email = ''
  errors.password = ''

  if (!form.email) { errors.email = 'Email is required'; return }
  if (!form.email.includes('@')) { errors.email = 'Enter a valid email'; return }
  if (!form.password) { errors.password = 'Password is required'; return }
  if (form.password.length < 3) { errors.password = 'Password too short'; return }

  loading.value = true
  await new Promise(r => setTimeout(r, 1200))

  const ok = auth.login(form.email, form.password)
  if (ok) {
    toast.success('Welcome back! Dashboard loaded.')
    router.push('/dashboard')
  } else {
    toast.error('Invalid credentials')
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-primary);
  position: relative;
  overflow: hidden;
}

.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 40px 40px;
}

.bg-gradient {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 60% 50% at 50% -20%, rgba(34, 197, 94, 0.08) 0%, transparent 70%),
    radial-gradient(ellipse 40% 40% at 80% 80%, rgba(59, 130, 246, 0.05) 0%, transparent 60%);
}

.login-container {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  width: 100%;
  max-width: 440px;
  padding: 24px;
  animation: slideUp 0.5s ease;
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-logo {
  animation: float 3s ease-in-out infinite;
}

.brand-name {
  font-size: 22px;
  font-weight: 800;
  color: var(--text-primary);
}

.brand-sub {
  font-size: 12px;
  color: var(--accent);
  font-weight: 500;
  letter-spacing: 0.5px;
}

.login-card {
  width: 100%;
  padding: 32px;
  box-shadow: var(--shadow-lg), 0 0 60px rgba(34, 197, 94, 0.05);
}

.card-header {
  margin-bottom: 28px;
  text-align: center;
}

.card-header h1 {
  font-size: 24px;
  font-weight: 800;
  color: var(--text-primary);
  margin-bottom: 6px;
}

.card-header p {
  font-size: 14px;
  color: var(--text-secondary);
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-group label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
}

.label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.forgot-link {
  font-size: 12px;
  color: var(--accent);
  text-decoration: none;
}
.forgot-link:hover { opacity: 0.8; }

.input-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  background: var(--bg-primary);
  border: 1.5px solid var(--border);
  border-radius: var(--radius-md);
  transition: var(--transition);
}

.input-wrap.focused {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-dim);
}

.input-wrap.error { border-color: #ef4444; }

.input-icon { color: var(--text-muted); flex-shrink: 0; }

.input-wrap input {
  flex: 1;
  background: none;
  border: none;
  font-size: 14px;
  color: var(--text-primary);
  min-width: 0;
}

.input-wrap input::placeholder { color: var(--text-muted); }

.eye-btn {
  color: var(--text-muted);
  display: flex;
  cursor: pointer;
  transition: var(--transition);
}
.eye-btn:hover { color: var(--text-primary); }

.field-error {
  font-size: 12px;
  color: #ef4444;
}

.demo-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-muted);
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 8px 12px;
}

.login-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 13px 24px;
  background: var(--accent);
  color: #000;
  font-size: 15px;
  font-weight: 700;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: var(--transition);
  margin-top: 4px;
  letter-spacing: 0.2px;
}

.login-btn:hover:not(:disabled) {
  background: #16a34a;
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(34, 197, 94, 0.35);
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.login-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 20px;
  font-size: 12px;
  color: var(--text-muted);
}

.spin {
  animation: spin 0.8s linear infinite;
}

.stats-preview {
  display: flex;
  gap: 24px;
}

.preview-stat {
  text-align: center;
}

.preview-value {
  font-size: 18px;
  font-weight: 800;
}

.preview-label {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 2px;
}
</style>
