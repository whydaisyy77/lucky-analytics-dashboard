<template>
  <aside class="sidebar" :class="{ collapsed: !app.sidebarOpen }">
    <div class="sidebar-logo">
      <div class="logo-icon">
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" rx="8" fill="#22c55e" fill-opacity="0.15"/>
          <circle cx="16" cy="16" r="10" fill="none" stroke="#22c55e" stroke-width="1.5"/>
          <path d="M10 20 L16 10 L22 20" fill="none" stroke="#22c55e" stroke-width="1.5" stroke-linejoin="round"/>
          <line x1="11" y1="17" x2="21" y2="17" stroke="#22c55e" stroke-width="1.5"/>
        </svg>
      </div>
      <Transition name="fade-text">
        <div v-if="app.sidebarOpen" class="logo-text">
          <span class="logo-name">Lucky</span>
          <span class="logo-sub">Analytics</span>
        </div>
      </Transition>
    </div>

    <nav class="sidebar-nav">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="nav-item"
        :data-tooltip="!app.sidebarOpen ? item.label : undefined"
      >
        <div class="nav-icon">
          <component :is="item.icon" :size="18" />
        </div>
        <Transition name="fade-text">
          <span v-if="app.sidebarOpen" class="nav-label">{{ item.label }}</span>
        </Transition>
        <Transition name="fade-text">
          <span v-if="app.sidebarOpen && item.badge" class="nav-badge">{{ item.badge }}</span>
        </Transition>
      </RouterLink>
    </nav>

    <div class="sidebar-footer">
      <div class="user-mini" :class="{ 'no-label': !app.sidebarOpen }">
        <div class="user-avatar">
          <span>{{ auth.user?.name?.[0] || 'A' }}</span>
        </div>
        <Transition name="fade-text">
          <div v-if="app.sidebarOpen" class="user-info">
            <span class="user-name">{{ auth.user?.name }}</span>
            <span class="user-role">{{ auth.user?.role }}</span>
          </div>
        </Transition>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { LayoutDashboard, Users, CreditCard, Gamepad2, BarChart3, Settings } from 'lucide-vue-next'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'
import { useI18n } from '@/i18n'

const app = useAppStore()
const auth = useAuthStore()
const notifs = useNotificationsStore()
const { t } = useI18n()

const navItems = computed(() => [
  { to: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
  { to: '/players', label: t('nav.players'), icon: Users },
  { to: '/deposits', label: t('nav.deposits'), icon: CreditCard },
  { to: '/games', label: t('nav.games'), icon: Gamepad2 },
  { to: '/analytics', label: t('nav.analytics'), icon: BarChart3 },
  { to: '/settings', label: t('nav.settings'), icon: Settings }
])
</script>

<style scoped>
.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  width: var(--sidebar-width);
  background: var(--bg-secondary);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  z-index: 100;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.sidebar.collapsed {
  width: 64px;
}

.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 20px 18px;
  border-bottom: 1px solid var(--border);
  min-height: 64px;
  overflow: hidden;
}

.logo-icon { flex-shrink: 0; }

.logo-text {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  white-space: nowrap;
}

.logo-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.2;
}

.logo-sub {
  font-size: 10px;
  font-weight: 500;
  color: var(--accent);
  letter-spacing: 1.5px;
  text-transform: uppercase;
}

.sidebar-nav {
  flex: 1;
  padding: 12px 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-y: auto;
  overflow-x: hidden;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  transition: var(--transition);
  position: relative;
  white-space: nowrap;
  overflow: hidden;
  cursor: pointer;
  text-decoration: none;
}

.nav-item:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.nav-item.router-link-active {
  background: var(--accent-dim);
  color: var(--accent);
}

.nav-item.router-link-active .nav-icon {
  color: var(--accent);
}

.nav-icon {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
}

.nav-label {
  font-size: 14px;
  font-weight: 500;
  flex: 1;
}

.nav-badge {
  background: var(--accent);
  color: #000;
  font-size: 10px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 10px;
  flex-shrink: 0;
}

.sidebar-footer {
  padding: 12px 8px;
  border-top: 1px solid var(--border);
  overflow: hidden;
}

.user-mini {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-radius: var(--radius-md);
  transition: var(--transition);
  cursor: pointer;
}

.user-mini:hover { background: var(--bg-hover); }

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--accent-dim);
  border: 1.5px solid var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  color: var(--accent);
  flex-shrink: 0;
}

.user-info {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  white-space: nowrap;
}

.user-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.user-role {
  font-size: 11px;
  color: var(--text-muted);
}

.fade-text-enter-active,
.fade-text-leave-active {
  transition: opacity 0.2s ease, width 0.3s ease;
}
.fade-text-enter-from,
.fade-text-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .sidebar {
    transform: translateX(-100%);
    width: var(--sidebar-width);
  }
  .sidebar.mobile-open {
    transform: translateX(0);
  }
}
</style>
