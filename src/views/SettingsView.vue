<template>
  <div class="settings-view">
    <div class="page-header animate-slide-up">
      <div>
        <h2>{{ t('settings.title') }}</h2>
        <p class="page-sub">{{ t('settings.subtitle') }}</p>
      </div>
    </div>

    <div class="settings-grid">
      <!-- Profile Card -->
      <div class="settings-card glass-card animate-slide-up" style="animation-delay:80ms">
        <div class="card-title">
          <User :size="16" />
          <span>{{ t('settings.profile') }}</span>
        </div>
        <div class="profile-section">
          <div class="avatar-wrapper">
            <div class="profile-avatar">
              <span>{{ auth.user?.name?.[0] || 'A' }}</span>
            </div>
            <button class="avatar-edit-btn" @click="showAvatarHint">
              <Camera :size="14" />
            </button>
          </div>
          <div class="profile-info">
            <div class="profile-name">{{ auth.user?.name }}</div>
            <div class="profile-role">{{ auth.user?.role }}</div>
            <div class="profile-email">{{ auth.user?.email }}</div>
          </div>
        </div>

        <div class="form-fields">
          <div class="field-group">
            <label>{{ t('settings.displayName') }}</label>
            <input v-model="profileForm.name" class="settings-input" :placeholder="t('settings.displayName')" />
          </div>
          <div class="field-group">
            <label>{{ t('settings.email') }}</label>
            <input v-model="profileForm.email" type="email" class="settings-input" :placeholder="t('settings.email')" />
          </div>
          <div class="field-group">
            <label>{{ t('settings.role') }}</label>
            <input :value="auth.user?.role" class="settings-input" disabled />
          </div>
          <button @click="saveProfile" class="save-btn">
            <Save :size="15" />
            {{ t('settings.saveChanges') }}
          </button>
        </div>
      </div>

      <!-- Appearance -->
      <div class="settings-card glass-card animate-slide-up" style="animation-delay:160ms">
        <div class="card-title">
          <Palette :size="16" />
          <span>{{ t('settings.appearance') }}</span>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">{{ t('settings.theme') }}</span>
            <span class="setting-desc">{{ t('settings.themeDesc') }}</span>
          </div>
          <div class="theme-toggle-group">
            <button
              @click="app.setTheme('dark')"
              class="theme-btn"
              :class="{ active: app.theme === 'dark' }"
            >
              <Moon :size="14" />
              {{ t('settings.dark') }}
            </button>
            <button
              @click="app.setTheme('light')"
              class="theme-btn"
              :class="{ active: app.theme === 'light' }"
            >
              <Sun :size="14" />
              {{ t('settings.light') }}
            </button>
          </div>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">{{ t('settings.language') }}</span>
            <span class="setting-desc">{{ t('settings.languageDesc') }}</span>
          </div>
          <select v-model="app.language" class="settings-select">
            <option value="en">🇺🇸 English</option>
            <option value="uk">🇺🇦 Українська</option>
            <option value="pl">🇵🇱 Polski</option>
            <option value="de">🇩🇪 Deutsch</option>
            <option value="es">🇪🇸 Español</option>
          </select>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">{{ t('settings.compactMode') }}</span>
            <span class="setting-desc">{{ t('settings.compactModeDesc') }}</span>
          </div>
          <div class="toggle-switch" :class="{ on: compactMode }" @click="compactMode = !compactMode">
            <div class="toggle-knob"></div>
          </div>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">{{ t('settings.animations') }}</span>
            <span class="setting-desc">{{ t('settings.animationsDesc') }}</span>
          </div>
          <div class="toggle-switch on">
            <div class="toggle-knob"></div>
          </div>
        </div>
      </div>

      <!-- Notifications -->
      <div class="settings-card glass-card animate-slide-up" style="animation-delay:240ms">
        <div class="card-title">
          <Bell :size="16" />
          <span>{{ t('settings.notifications') }}</span>
        </div>

        <div v-for="n in notifSettings" :key="n.key" class="setting-row">
          <div class="setting-info">
            <span class="setting-label">{{ n.label }}</span>
            <span class="setting-desc">{{ n.desc }}</span>
          </div>
          <div class="toggle-switch" :class="{ on: notifEnabled[n.key] }" @click="notifEnabled[n.key] = !notifEnabled[n.key]">
            <div class="toggle-knob"></div>
          </div>
        </div>
      </div>

      <!-- Live Mode & System -->
      <div class="settings-card glass-card animate-slide-up" style="animation-delay:320ms">
        <div class="card-title">
          <Settings2 :size="16" />
          <span>{{ t('settings.system') }}</span>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">{{ t('settings.liveMode') }}</span>
            <span class="setting-desc">{{ t('settings.liveModeDesc') }}</span>
          </div>
          <div class="toggle-switch" :class="{ on: app.liveMode }" @click="toggleLive">
            <div class="toggle-knob"></div>
          </div>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">{{ t('settings.refreshRate') }}</span>
            <span class="setting-desc">{{ t('settings.refreshRateDesc') }}</span>
          </div>
          <select class="settings-select">
            <option>Every 3s</option>
            <option>Every 5s</option>
            <option>Every 10s</option>
            <option>Every 30s</option>
          </select>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">{{ t('settings.timezone') }}</span>
            <span class="setting-desc">{{ t('settings.timezoneDesc') }}</span>
          </div>
          <select class="settings-select">
            <option>UTC+0</option>
            <option>UTC+1</option>
            <option>UTC+2</option>
            <option>UTC+3</option>
          </select>
        </div>

        <div class="danger-zone">
          <div class="dz-label">{{ t('settings.dangerZone') }}</div>
          <button @click="handleLogout" class="logout-btn">
            <LogOut :size="15" />
            {{ t('settings.signOut') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Version info -->
    <div class="version-info animate-slide-up" style="animation-delay:400ms">
      <div class="vi-item">
        <span class="vi-label">Version</span>
        <span class="vi-val">v2.4.1</span>
      </div>
      <div class="vi-divider"></div>
      <div class="vi-item">
        <span class="vi-label">Build</span>
        <span class="vi-val">#2026.06.03</span>
      </div>
      <div class="vi-divider"></div>
      <div class="vi-item">
        <span class="vi-label">Environment</span>
        <span class="vi-val" style="color:#22c55e">Production</span>
      </div>
      <div class="vi-divider"></div>
      <div class="vi-item">
        <span class="vi-label">Status</span>
        <span class="vi-val" style="color:#22c55e">
          <span class="status-dot"></span>
          All systems operational
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { User, Palette, Bell, Settings2, Moon, Sun, Save, LogOut, Camera } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import { useToast } from '@/composables/useToast'
import { useI18n } from '@/i18n'

const auth = useAuthStore()
const app = useAppStore()
const router = useRouter()
const toast = useToast()
const { t } = useI18n()

const compactMode = ref(false)

const profileForm = reactive({
  name: auth.user?.name || '',
  email: auth.user?.email || ''
})

const notifEnabled = reactive({ deposits: true, vip: true, fraud: true, revenue: false, campaign: false })

const notifSettings = computed(() => [
  { key: 'deposits', label: t('settings.notifDeposits'), desc: t('settings.notifDepositsDesc') },
  { key: 'vip', label: t('settings.notifVip'), desc: t('settings.notifVipDesc') },
  { key: 'fraud', label: t('settings.notifFraud'), desc: t('settings.notifFraudDesc') },
  { key: 'revenue', label: t('settings.notifRevenue'), desc: t('settings.notifRevenueDesc') },
  { key: 'campaign', label: t('settings.notifCampaign'), desc: t('settings.notifCampaignDesc') }
])

function saveProfile() {
  auth.updateUser({ name: profileForm.name, email: profileForm.email })
  toast.success('Profile updated successfully')
}

function showAvatarHint() {
  toast.info('Avatar upload coming soon')
}

function toggleLive() {
  app.liveMode = !app.liveMode
  toast.info(app.liveMode ? 'Live mode enabled' : 'Live mode disabled')
}

function handleLogout() {
  auth.logout()
  router.push('/login')
  toast.success('Signed out successfully')
}
</script>

<style scoped>
.settings-view { display: flex; flex-direction: column; gap: 20px; }

.page-header h2 { font-size: 22px; font-weight: 800; color: var(--text-primary); }
.page-sub { font-size: 13px; color: var(--text-muted); margin-top: 2px; }

.settings-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.settings-card { padding: 20px; }

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 18px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.profile-section {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 20px;
  padding: 16px;
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
}

.avatar-wrapper { position: relative; }

.profile-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--accent-dim);
  border: 2px solid var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 800;
  color: var(--accent);
  flex-shrink: 0;
}

.avatar-edit-btn {
  position: absolute;
  bottom: -2px;
  right: -2px;
  width: 22px;
  height: 22px;
  background: var(--bg-secondary);
  border: 1.5px solid var(--border);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--text-secondary);
  transition: var(--transition);
}
.avatar-edit-btn:hover { background: var(--accent-dim); color: var(--accent); }

.profile-name { font-size: 15px; font-weight: 700; color: var(--text-primary); }
.profile-role { font-size: 12px; color: var(--accent); font-weight: 600; }
.profile-email { font-size: 12px; color: var(--text-muted); }

.form-fields { display: flex; flex-direction: column; gap: 12px; }

.field-group { display: flex; flex-direction: column; gap: 5px; }
.field-group label { font-size: 12px; font-weight: 600; color: var(--text-secondary); }

.settings-input {
  padding: 9px 12px;
  background: var(--bg-primary);
  border: 1.5px solid var(--border);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  font-size: 14px;
  font-family: inherit;
  transition: var(--transition);
  width: 100%;
}
.settings-input:focus { border-color: var(--accent); outline: none; }
.settings-input:disabled { opacity: 0.5; cursor: not-allowed; }

.save-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 10px;
  background: var(--accent);
  color: #000;
  font-size: 14px;
  font-weight: 700;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: var(--transition);
  margin-top: 4px;
}
.save-btn:hover { background: #16a34a; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(34,197,94,0.3); }

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid var(--border);
  gap: 16px;
}
.setting-row:last-of-type { border-bottom: none; }

.setting-info { flex: 1; }
.setting-label { font-size: 14px; font-weight: 600; color: var(--text-primary); display: block; }
.setting-desc { font-size: 12px; color: var(--text-muted); }

.theme-toggle-group { display: flex; gap: 4px; }

.theme-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 7px 14px;
  border-radius: var(--radius-md);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-muted);
  cursor: pointer;
  transition: var(--transition);
  border: 1px solid var(--border);
}
.theme-btn:hover { color: var(--text-primary); }
.theme-btn.active { background: var(--accent-dim); color: var(--accent); border-color: rgba(34,197,94,0.3); }

.settings-select {
  padding: 8px 28px 8px 10px;
  background: var(--bg-primary);
  border: 1.5px solid var(--border);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  font-size: 13px;
  cursor: pointer;
  font-family: inherit;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
  min-width: 120px;
}
.settings-select:focus { border-color: var(--accent); outline: none; }

.toggle-switch {
  width: 44px;
  height: 24px;
  border-radius: 12px;
  background: var(--bg-hover);
  border: 1.5px solid var(--border);
  cursor: pointer;
  transition: var(--transition);
  position: relative;
  flex-shrink: 0;
}

.toggle-switch.on {
  background: var(--accent);
  border-color: var(--accent);
}

.toggle-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--text-secondary);
  transition: transform 0.2s ease, background 0.2s ease;
}

.toggle-switch.on .toggle-knob {
  transform: translateX(20px);
  background: #000;
}

.danger-zone {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(239,68,68,0.2);
}

.dz-label { font-size: 11px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; color: #ef4444; margin-bottom: 10px; }

.logout-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 16px;
  background: rgba(239,68,68,0.1);
  border: 1px solid rgba(239,68,68,0.25);
  border-radius: var(--radius-md);
  color: #ef4444;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition);
}
.logout-btn:hover { background: rgba(239,68,68,0.2); }

/* Version info */
.version-info {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 20px;
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  flex-wrap: wrap;
}

.vi-item { display: flex; flex-direction: column; gap: 2px; }
.vi-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-muted); font-weight: 600; }
.vi-val { font-size: 13px; font-weight: 700; color: var(--text-primary); display: flex; align-items: center; gap: 5px; }
.vi-divider { width: 1px; height: 30px; background: var(--border); }

.status-dot {
  width: 7px;
  height: 7px;
  background: #22c55e;
  border-radius: 50%;
  animation: blink 2s ease-in-out infinite;
}

@media (max-width: 960px) { .settings-grid { grid-template-columns: 1fr; } }
</style>
