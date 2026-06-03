<template>
  <header class="header">
    <div class="header-left">
      <button class="icon-btn" @click="app.toggleSidebar()">
        <PanelLeft :size="18" />
      </button>
      <div class="page-title">
        <h1>{{ pageTitle }}</h1>
        <span class="breadcrumb">Lucky Analytics / {{ pageTitle }}</span>
      </div>
    </div>

    <div class="header-right">
      <button class="search-trigger" @click="$emit('openPalette')">
        <Search :size="14" />
        <span>{{ t('header.search') }}</span>
        <kbd>⌘K</kbd>
      </button>

      <div class="live-badge" :class="{ active: app.liveMode }">
        <span class="live-dot"></span>
        <span>{{ t('header.live') }}</span>
      </div>

      <button class="icon-btn" @click="toggleNotifications" ref="notifBtn">
        <Bell :size="18" />
        <span v-if="notifs.unreadCount > 0" class="notif-badge">{{ notifs.unreadCount }}</span>
      </button>

      <div class="user-chip" @click="goToSettings">
        <div class="chip-avatar">{{ auth.user?.name?.[0] || 'A' }}</div>
        <span>{{ auth.user?.name?.split(' ')[0] }}</span>
        <ChevronDown :size="14" />
      </div>
    </div>

    <Teleport to="body">
      <Transition name="panel">
        <NotificationPanel v-if="showNotifs" @close="showNotifs = false" />
      </Transition>
    </Teleport>
  </header>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { PanelLeft, Search, Bell, ChevronDown } from 'lucide-vue-next'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'
import { useI18n } from '@/i18n'
import NotificationPanel from './NotificationPanel.vue'

const app = useAppStore()
const auth = useAuthStore()
const notifs = useNotificationsStore()
const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const showNotifs = ref(false)

const pageTitleKeys = {
  '/dashboard': 'nav.dashboard',
  '/players': 'nav.players',
  '/deposits': 'nav.deposits',
  '/games': 'nav.games',
  '/analytics': 'nav.analytics',
  '/settings': 'nav.settings'
}

const pageTitle = computed(() => t(pageTitleKeys[route.path] || 'nav.dashboard'))

function toggleNotifications() {
  showNotifs.value = !showNotifs.value
}

function goToSettings() {
  router.push('/settings')
}
</script>

<style scoped>
.header {
  height: var(--header-height);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 50;
  gap: 16px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.page-title h1 {
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1;
}

.page-title .breadcrumb {
  font-size: 11px;
  color: var(--text-muted);
  display: block;
  margin-top: 2px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-btn {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  transition: var(--transition);
  position: relative;
}

.icon-btn:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.notif-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 16px;
  height: 16px;
  background: #ef4444;
  border-radius: 50%;
  font-size: 9px;
  font-weight: 700;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid var(--bg-secondary);
}

.search-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  color: var(--text-muted);
  font-size: 13px;
  cursor: pointer;
  transition: var(--transition);
  min-width: 200px;
}

.search-trigger:hover {
  border-color: var(--accent);
  color: var(--text-secondary);
}

.search-trigger kbd {
  margin-left: auto;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 1px 5px;
  font-size: 11px;
  font-family: inherit;
}

.live-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  color: #ef4444;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: var(--transition);
}

.live-badge.active {
  background: rgba(34, 197, 94, 0.1);
  border-color: rgba(34, 197, 94, 0.3);
  color: var(--accent);
}

.live-dot {
  width: 7px;
  height: 7px;
  background: currentColor;
  border-radius: 50%;
  animation: blink 1.5s ease-in-out infinite;
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px 6px 6px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  cursor: pointer;
  transition: var(--transition);
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
}

.user-chip:hover {
  border-color: var(--accent);
}

.chip-avatar {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--accent-dim);
  color: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
}

.panel-enter-active,
.panel-leave-active {
  transition: opacity 0.2s ease, transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}
.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.97);
}

@media (max-width: 768px) {
  .search-trigger { display: none; }
  .page-title .breadcrumb { display: none; }
}
</style>
