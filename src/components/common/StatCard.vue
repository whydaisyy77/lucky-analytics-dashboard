<template>
  <div class="stat-card glass-card" :style="{ '--accent-color': color }">
    <div class="stat-top">
      <div class="stat-icon" :style="{ background: `${color}18`, color }">
        <component :is="icon" :size="20" />
      </div>
      <div class="stat-trend" :class="trend >= 0 ? 'up' : 'down'">
        <TrendingUp v-if="trend >= 0" :size="12" />
        <TrendingDown v-else :size="12" />
        {{ Math.abs(trend) }}%
      </div>
    </div>
    <div class="stat-value">{{ prefix }}{{ formattedValue }}</div>
    <div class="stat-label">{{ label }}</div>
    <div class="stat-bar">
      <div class="bar-fill" :style="{ width: `${barWidth}%`, background: color }"></div>
    </div>
  </div>
</template>

<script setup>
import { computed, toRef } from 'vue'
import { TrendingUp, TrendingDown } from 'lucide-vue-next'
import { useCounter } from '@/composables/useCounter'

const props = defineProps({
  label: String,
  value: Number,
  prefix: { type: String, default: '' },
  suffix: { type: String, default: '' },
  trend: { type: Number, default: 0 },
  color: { type: String, default: '#22c55e' },
  icon: Object,
  barWidth: { type: Number, default: 75 }
})

const animated = useCounter(toRef(props, 'value'))

const formattedValue = computed(() => {
  const n = animated.value
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
  return n.toLocaleString()
})
</script>

<style scoped>
.stat-card {
  padding: 20px;
  cursor: default;
  transition: var(--transition-slow);
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--accent-color);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.3s ease;
}

.stat-card:hover::before { transform: scaleX(1); }

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3), 0 0 0 1px var(--accent-color, #22c55e) / 20%;
  border-color: rgba(255, 255, 255, 0.1);
}

.stat-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16px;
}

.stat-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 20px;
}

.stat-trend.up { background: rgba(34, 197, 94, 0.1); color: #22c55e; }
.stat-trend.down { background: rgba(239, 68, 68, 0.1); color: #ef4444; }

.stat-value {
  font-size: 28px;
  font-weight: 800;
  color: var(--text-primary);
  letter-spacing: -0.5px;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 14px;
}

.stat-bar {
  height: 3px;
  background: var(--bg-primary);
  border-radius: 2px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 2px;
  opacity: 0.7;
  transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}
</style>
