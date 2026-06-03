<template>
  <div class="notif-overlay" @click.self="$emit('close')">
    <div class="notif-panel glass-card">
      <div class="notif-header">
        <span class="notif-title">Notifications</span>
        <div class="notif-actions">
          <button v-if="notifs.unreadCount > 0" @click="notifs.markAllRead()" class="mark-all-btn">
            Mark all read
          </button>
          <button class="close-btn" @click="$emit('close')">
            <X :size="16" />
          </button>
        </div>
      </div>

      <div class="notif-list">
        <div
          v-for="notif in notifs.items"
          :key="notif.id"
          class="notif-item"
          :class="{ unread: !notif.read }"
          @click="notifs.markRead(notif.id)"
        >
          <div class="notif-icon" :class="`icon-${notif.type}`">
            <component :is="getIcon(notif.type)" :size="14" />
          </div>
          <div class="notif-content">
            <div class="notif-item-title">{{ notif.title }}</div>
            <div class="notif-item-text">{{ notif.text }}</div>
            <div class="notif-time">{{ notif.time }}</div>
          </div>
          <div v-if="!notif.read" class="unread-dot"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { X, CreditCard, Crown, TrendingUp, Megaphone, Shield } from 'lucide-vue-next'
import { useNotificationsStore } from '@/stores/notifications'

const notifs = useNotificationsStore()

const icons = { deposit: CreditCard, vip: Crown, success: TrendingUp, campaign: Megaphone, alert: Shield }
function getIcon(type) { return icons[type] || TrendingUp }

defineEmits(['close'])
</script>

<style scoped>
.notif-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
}

.notif-panel {
  position: absolute;
  top: 72px;
  right: 24px;
  width: 360px;
  max-height: 480px;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-lg);
}

.notif-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px 12px;
  border-bottom: 1px solid var(--border);
}

.notif-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}

.notif-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mark-all-btn {
  font-size: 12px;
  color: var(--accent);
  cursor: pointer;
  transition: var(--transition);
}
.mark-all-btn:hover { opacity: 0.8; }

.close-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  color: var(--text-muted);
  cursor: pointer;
  transition: var(--transition);
}
.close-btn:hover { background: var(--bg-hover); color: var(--text-primary); }

.notif-list {
  overflow-y: auto;
  flex: 1;
  padding: 8px;
}

.notif-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: var(--transition);
  position: relative;
}

.notif-item:hover { background: var(--bg-hover); }
.notif-item.unread { background: var(--accent-dim); }
.notif-item.unread:hover { background: rgba(34, 197, 94, 0.2); }

.notif-icon {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-deposit { background: rgba(34, 197, 94, 0.15); color: #22c55e; }
.icon-vip { background: rgba(168, 85, 247, 0.15); color: #a855f7; }
.icon-success { background: rgba(59, 130, 246, 0.15); color: #3b82f6; }
.icon-campaign { background: rgba(234, 179, 8, 0.15); color: #eab308; }
.icon-alert { background: rgba(239, 68, 68, 0.15); color: #ef4444; }

.notif-content { flex: 1; min-width: 0; }
.notif-item-title { font-size: 13px; font-weight: 600; color: var(--text-primary); margin-bottom: 2px; }
.notif-item-text { font-size: 12px; color: var(--text-secondary); line-height: 1.4; }
.notif-time { font-size: 11px; color: var(--text-muted); margin-top: 4px; }

.unread-dot {
  width: 8px;
  height: 8px;
  background: var(--accent);
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 4px;
}
</style>
