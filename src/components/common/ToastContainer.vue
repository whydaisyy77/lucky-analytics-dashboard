<template>
  <Teleport to="body">
    <div class="toast-container">
      <TransitionGroup name="toast" tag="div">
        <div
          v-for="toast in app.toasts"
          :key="toast.id"
          class="toast"
          :class="`toast-${toast.type}`"
          @click="app.removeToast(toast.id)"
        >
          <div class="toast-icon">
            <component :is="getIcon(toast.type)" :size="16" />
          </div>
          <span class="toast-message">{{ toast.message }}</span>
          <button class="toast-close">
            <X :size="14" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup>
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-vue-next'
import { useAppStore } from '@/stores/app'

const app = useAppStore()
const icons = { success: CheckCircle, error: AlertCircle, info: Info, warning: AlertTriangle }
function getIcon(type) { return icons[type] || Info }
</script>

<style scoped>
.toast-container {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  border: 1px solid;
  backdrop-filter: blur(20px);
  box-shadow: var(--shadow-lg);
  cursor: pointer;
  pointer-events: all;
  max-width: 360px;
  font-size: 13px;
  font-weight: 500;
}

.toast-success { background: rgba(34, 197, 94, 0.15); border-color: rgba(34, 197, 94, 0.3); color: #22c55e; }
.toast-error { background: rgba(239, 68, 68, 0.15); border-color: rgba(239, 68, 68, 0.3); color: #ef4444; }
.toast-info { background: rgba(59, 130, 246, 0.15); border-color: rgba(59, 130, 246, 0.3); color: #3b82f6; }
.toast-warning { background: rgba(234, 179, 8, 0.15); border-color: rgba(234, 179, 8, 0.3); color: #eab308; }

.toast-message { flex: 1; color: var(--text-primary); }
.toast-close { opacity: 0.6; display: flex; }

.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(40px) scale(0.95);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(40px) scale(0.9);
}
.toast-move {
  transition: transform 0.3s ease;
}
</style>
