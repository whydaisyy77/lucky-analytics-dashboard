<template>
  <div class="dashboard">
    <!-- Stats Grid -->
    <div class="stats-grid">
      <StatCard
        v-for="(card, i) in statCards"
        :key="card.label"
        v-bind="card"
        :style="{ animationDelay: `${i * 80}ms` }"
        class="animate-slide-up"
      />
    </div>

    <!-- Charts Row -->
    <div class="charts-row">
      <div class="chart-card glass-card animate-slide-up" style="animation-delay:320ms">
        <div class="chart-header">
          <div>
            <h3>{{ t('dashboard.revenueOverview') }}</h3>
            <p class="chart-sub">{{ t('dashboard.revenueDesc') }}</p>
          </div>
          <div class="chart-controls">
            <button
              v-for="p in periods"
              :key="p.key"
              class="period-btn"
              :class="{ active: revPeriod === p.key }"
              @click="revPeriod = p.key"
            >{{ p.label }}</button>
          </div>
        </div>
        <div class="chart-body">
          <LineChart
            :labels="revenueLabels"
            :datasets="revenueDatasets"
          />
        </div>
      </div>

      <div class="chart-card glass-card animate-slide-up" style="animation-delay:400ms">
        <div class="chart-header">
          <div>
            <h3>{{ t('dashboard.registrations') }}</h3>
            <p class="chart-sub">{{ t('dashboard.registrationsDesc') }}</p>
          </div>
        </div>
        <div class="chart-body">
          <BarChart
            :labels="analyticsData.months"
            :datasets="registrationDatasets"
          />
        </div>
      </div>
    </div>

    <!-- Bottom Row -->
    <div class="bottom-row">
      <!-- Activity Feed -->
      <div class="activity-card glass-card animate-slide-up" style="animation-delay:480ms">
        <div class="section-header">
          <h3>{{ t('dashboard.liveActivity') }}</h3>
          <span class="live-pill">
            <span class="live-dot-sm"></span> {{ t('header.live') }}
          </span>
        </div>
        <div class="activity-list">
          <TransitionGroup name="activity">
            <div
              v-for="event in liveActivity"
              :key="event.id"
              class="activity-item"
            >
              <div class="activity-icon" :class="`ai-${event.type}`">{{ event.icon }}</div>
              <div class="activity-info">
                <span class="activity-text">{{ event.text }}</span>
                <span class="activity-user">{{ event.user }}</span>
              </div>
              <div class="activity-meta">
                <span class="activity-country">{{ event.country }}</span>
                <span class="activity-time">{{ event.time }}</span>
              </div>
            </div>
          </TransitionGroup>
        </div>
      </div>

      <!-- AI Insights -->
      <div class="insights-card glass-card animate-slide-up" style="animation-delay:560ms">
        <div class="section-header">
          <h3>{{ t('dashboard.aiInsights') }}</h3>
          <div class="ai-badge">
            <Sparkles :size="12" />
            <span>{{ t('dashboard.aiPowered') }}</span>
          </div>
        </div>
        <div class="insights-list">
          <div
            v-for="insight in aiInsights"
            :key="insight.id"
            class="insight-item"
          >
            <div class="insight-icon">{{ insight.icon }}</div>
            <div class="insight-content">
              <div class="insight-header-row">
                <span class="insight-title">{{ insight.title }}</span>
                <span class="insight-tag" :class="`tag-${insight.type}`">{{ insight.tag }}</span>
              </div>
              <p class="insight-text">{{ insight.text }}</p>
              <div class="insight-confidence">
                <span>{{ t('common.confidence') }}: {{ insight.confidence }}%</span>
                <div class="conf-bar">
                  <div class="conf-fill" :style="{ width: insight.confidence + '%' }"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Events -->
      <div class="events-card glass-card animate-slide-up" style="animation-delay:640ms">
        <div class="section-header">
          <h3>{{ t('dashboard.recentEvents') }}</h3>
          <button class="view-all-btn" @click="$router.push('/analytics')">{{ t('dashboard.viewAll') }}</button>
        </div>
        <div class="events-list">
          <div v-for="e in recentEvents" :key="e.id" class="event-item">
            <div class="event-dot" :style="{ background: e.color }">
              <span>{{ e.icon }}</span>
            </div>
            <div class="event-info">
              <span class="event-text">{{ e.text }}</span>
              <span class="event-detail">{{ e.detail }}</span>
            </div>
            <span class="event-time">{{ e.time }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Top Countries / World Map -->
    <div class="countries-section glass-card animate-slide-up" style="animation-delay:720ms">
      <div class="section-header">
        <h3>{{ t('dashboard.topCountries') }}</h3>
        <p class="chart-sub">{{ t('dashboard.topCountriesDesc') }}</p>
      </div>
      <div class="countries-grid">
        <div
          v-for="(c, i) in analyticsData.topCountries"
          :key="c.name"
          class="country-row"
          :style="{ animationDelay: `${i * 60}ms` }"
        >
          <div class="country-left">
            <span class="country-flag">{{ c.flag }}</span>
            <span class="country-name">{{ c.name }}</span>
          </div>
          <div class="country-bar-wrap">
            <div class="country-bar">
              <div
                class="country-bar-fill"
                :style="{
                  width: `${(c.revenue / analyticsData.topCountries[0].revenue * 100)}%`,
                  background: countryColors[i % countryColors.length]
                }"
              ></div>
            </div>
          </div>
          <div class="country-right">
            <span class="country-players">{{ c.players.toLocaleString() }}</span>
            <span class="country-revenue">${{ (c.revenue / 1000).toFixed(0) }}K</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Sparkles } from 'lucide-vue-next'
import { Users, DollarSign, TrendingUp, Activity } from 'lucide-vue-next'
import StatCard from '@/components/common/StatCard.vue'
import LineChart from '@/components/charts/LineChart.vue'
import BarChart from '@/components/charts/BarChart.vue'
import { useAppStore } from '@/stores/app'
import { useNotificationsStore } from '@/stores/notifications'
import { useToast } from '@/composables/useToast'
import { useI18n } from '@/i18n'
import { analyticsData, aiInsights, recentEvents, activityFeedData } from '@/data/mockData'

const app = useAppStore()
const notifs = useNotificationsStore()
const toast = useToast()
const { t } = useI18n()

const revPeriod = ref('7D')

const periods = computed(() => [
  { key: '7D', label: t('dashboard.period7d') },
  { key: '14D', label: t('dashboard.period14d') },
  { key: '30D', label: t('dashboard.period30d') }
])
const liveActivity = ref([...activityFeedData].slice(0, 6))
let liveId = 100
let liveTimer = null
let statsTimer = null

const countryColors = ['#22c55e', '#3b82f6', '#a855f7', '#eab308', '#ef4444', '#06b6d4', '#f97316', '#ec4899']

const statCards = computed(() => [
  { label: t('stats.totalUsers'), value: app.stats.totalUsers, trend: 4.2, color: '#22c55e', icon: Users, barWidth: 85 },
  { label: t('stats.deposits'), value: app.stats.deposits, prefix: '$', trend: 8.1, color: '#3b82f6', icon: DollarSign, barWidth: 72 },
  { label: t('stats.revenue'), value: app.stats.revenue, prefix: '$', trend: 12.3, color: '#a855f7', icon: TrendingUp, barWidth: 68 },
  { label: t('stats.activePlayers'), value: app.stats.activePlayers, trend: 2.8, color: '#f97316', icon: Activity, barWidth: 54 }
])

const periodDays = { '7D': 7, '14D': 14, '30D': 30 }
const revenueLabels = computed(() => {
  const days = periodDays[revPeriod.value] || 7
  return analyticsData.revenueByDay.slice(-days).map(d => `Day ${d.day}`)
})

const revenueDatasets = computed(() => [{
  label: 'Revenue',
  data: analyticsData.revenueByDay.slice(-(periodDays[revPeriod.value] || 7)).map(d => d.value),
  borderColor: '#22c55e',
  backgroundColor: 'rgba(34, 197, 94, 0.08)',
  borderWidth: 2,
  fill: true,
  tension: 0.4,
  pointRadius: 3,
  pointBackgroundColor: '#22c55e',
  pointHoverRadius: 6
}])

const registrationDatasets = computed(() => [{
  label: 'Registrations',
  data: analyticsData.registrationsByMonth,
  backgroundColor: (ctx) => {
    const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 240)
    gradient.addColorStop(0, 'rgba(59, 130, 246, 0.8)')
    gradient.addColorStop(1, 'rgba(59, 130, 246, 0.1)')
    return gradient
  },
  borderRadius: 6,
  borderSkipped: false
}])

const activityTemplates = [
  { type: 'registration', icon: '👤', text: 'New registration', users: ['quick_play99', 'ace_game7', 'nova_star21'], country: '🇵🇱' },
  { type: 'deposit', icon: '💳', text: 'Deposit received', users: ['boss_bet4', 'lucky_spin', 'top_player1'], country: '🇺🇦' },
  { type: 'vip', icon: '⭐', text: 'VIP level unlocked', users: ['gold_user88', 'vip_master'], country: '🇩🇪' },
  { type: 'fraud', icon: '🚨', text: 'Fraud alert', users: ['unknown_x1', 'sus_account'], country: '🌍' },
  { type: 'campaign', icon: '🎯', text: 'Campaign click', users: ['new_player22', 'fresh_user5'], country: '🇪🇸' }
]

function addLiveActivity() {
  const tpl = activityTemplates[Math.floor(Math.random() * activityTemplates.length)]
  const user = tpl.users[Math.floor(Math.random() * tpl.users.length)]
  liveActivity.value.unshift({
    id: ++liveId,
    type: tpl.type,
    icon: tpl.icon,
    text: tpl.text,
    user,
    country: tpl.country,
    time: 'just now'
  })
  if (liveActivity.value.length > 8) liveActivity.value.pop()
  liveActivity.value.forEach((item, i) => {
    if (i > 0) item.time = `${i * 2}m ago`
  })
}

onMounted(() => {
  if (app.liveMode) {
    liveTimer = setInterval(() => {
      addLiveActivity()
      if (Math.random() > 0.6) {
        notifs.pushRandomNotification()
        toast.info('New activity detected')
      }
    }, 5000)

    statsTimer = setInterval(() => {
      app.updateStats()
    }, 3000)
  }
})

onUnmounted(() => {
  clearInterval(liveTimer)
  clearInterval(statsTimer)
})
</script>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.charts-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.chart-card {
  padding: 20px;
}

.chart-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16px;
  gap: 12px;
}

.chart-header h3 {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}

.chart-sub {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 2px;
}

.chart-controls {
  display: flex;
  gap: 4px;
}

.period-btn {
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  cursor: pointer;
  transition: var(--transition);
}

.period-btn:hover { color: var(--text-primary); background: var(--bg-hover); }
.period-btn.active { background: var(--accent-dim); color: var(--accent); }

.chart-body {
  height: 200px;
  position: relative;
}

.bottom-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
}

.activity-card,
.insights-card,
.events-card {
  padding: 20px;
  overflow: hidden;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.section-header h3 {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}

.live-pill {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  background: rgba(34, 197, 94, 0.1);
  border: 1px solid rgba(34, 197, 94, 0.25);
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  color: var(--accent);
}

.live-dot-sm {
  width: 6px;
  height: 6px;
  background: var(--accent);
  border-radius: 50%;
  animation: blink 1.5s infinite;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 320px;
  overflow: hidden;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-radius: var(--radius-sm);
  transition: var(--transition);
  cursor: default;
}

.activity-item:hover { background: var(--bg-hover); }

.activity-icon {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
}

.ai-registration { background: rgba(59, 130, 246, 0.15); }
.ai-deposit { background: rgba(34, 197, 94, 0.15); }
.ai-vip { background: rgba(168, 85, 247, 0.15); }
.ai-fraud { background: rgba(239, 68, 68, 0.15); }
.ai-campaign { background: rgba(234, 179, 8, 0.15); }

.activity-info { flex: 1; min-width: 0; }
.activity-text { font-size: 12px; font-weight: 600; color: var(--text-primary); display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.activity-user { font-size: 11px; color: var(--text-muted); }

.activity-meta { text-align: right; flex-shrink: 0; }
.activity-country { font-size: 14px; display: block; }
.activity-time { font-size: 10px; color: var(--text-muted); }

.activity-enter-active { transition: all 0.3s ease; }
.activity-enter-from { opacity: 0; transform: translateY(-12px); }

.ai-badge {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  background: rgba(168, 85, 247, 0.1);
  border: 1px solid rgba(168, 85, 247, 0.25);
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  color: #a855f7;
}

.insights-list { display: flex; flex-direction: column; gap: 10px; }

.insight-item {
  display: flex;
  gap: 10px;
  padding: 10px;
  border-radius: var(--radius-md);
  background: var(--bg-primary);
  border: 1px solid var(--border);
  transition: var(--transition);
  cursor: default;
}

.insight-item:hover { border-color: var(--border-hover); }

.insight-icon { font-size: 18px; flex-shrink: 0; margin-top: 1px; }

.insight-content { flex: 1; min-width: 0; }

.insight-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}

.insight-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-primary);
}

.insight-tag {
  font-size: 10px;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 10px;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  flex-shrink: 0;
}

.tag-prediction { background: rgba(34,197,94,0.15); color: #22c55e; }
.tag-retention { background: rgba(59,130,246,0.15); color: #3b82f6; }
.tag-risk { background: rgba(239,68,68,0.15); color: #ef4444; }
.tag-growth { background: rgba(168,85,247,0.15); color: #a855f7; }
.tag-market { background: rgba(234,179,8,0.15); color: #eab308; }

.insight-text {
  font-size: 11px;
  color: var(--text-secondary);
  line-height: 1.5;
  margin-bottom: 6px;
}

.insight-confidence {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 10px;
  color: var(--text-muted);
}

.conf-bar {
  flex: 1;
  height: 3px;
  background: var(--bg-secondary);
  border-radius: 2px;
  overflow: hidden;
}

.conf-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 2px;
  opacity: 0.7;
  transition: width 1s ease;
}

.events-list { display: flex; flex-direction: column; gap: 10px; }

.event-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px;
  border-radius: var(--radius-sm);
  transition: var(--transition);
  cursor: default;
}

.event-item:hover { background: var(--bg-hover); }

.event-dot {
  width: 30px;
  height: 30px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
  opacity: 0.9;
}

.event-info { flex: 1; min-width: 0; }
.event-text { font-size: 12px; font-weight: 600; color: var(--text-primary); display: block; }
.event-detail { font-size: 11px; color: var(--text-muted); }

.event-time {
  font-size: 11px;
  color: var(--text-muted);
  flex-shrink: 0;
  margin-top: 2px;
}

.view-all-btn {
  font-size: 12px;
  color: var(--accent);
  cursor: pointer;
  transition: var(--transition);
}
.view-all-btn:hover { opacity: 0.8; }

/* Countries */
.countries-section { padding: 20px; }

.countries-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 4px;
}

.country-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border-radius: var(--radius-sm);
  transition: var(--transition);
  animation: slideUp 0.4s ease forwards;
  cursor: default;
}

.country-row:hover { background: var(--bg-hover); }

.country-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 120px;
}

.country-flag { font-size: 18px; }
.country-name { font-size: 13px; font-weight: 600; color: var(--text-primary); }

.country-bar-wrap { flex: 1; }

.country-bar {
  height: 6px;
  background: var(--bg-primary);
  border-radius: 3px;
  overflow: hidden;
}

.country-bar-fill {
  height: 100%;
  border-radius: 3px;
  opacity: 0.8;
  transition: width 1s cubic-bezier(0.4, 0, 0.2, 1);
}

.country-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  min-width: 80px;
}

.country-players {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
}

.country-revenue {
  font-size: 11px;
  color: var(--text-muted);
}

@media (max-width: 1200px) {
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
  .charts-row { grid-template-columns: 1fr; }
  .bottom-row { grid-template-columns: 1fr; }
  .countries-grid { grid-template-columns: 1fr; }
}

@media (max-width: 768px) {
  .stats-grid { grid-template-columns: 1fr 1fr; }
}
</style>
