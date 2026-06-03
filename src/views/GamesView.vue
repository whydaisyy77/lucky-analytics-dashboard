<template>
  <div class="games-view">
    <div class="page-header animate-slide-up">
      <div>
        <h2>{{ t('games.title') }}</h2>
        <p class="page-sub">{{ t('games.subtitle') }}</p>
      </div>
    </div>

    <div class="games-grid">
      <div
        v-for="(game, i) in games"
        :key="game.id"
        class="game-card glass-card animate-slide-up"
        :style="{ animationDelay: `${i * 80}ms` }"
        @click="selectGame(game)"
      >
        <div class="game-card-top">
          <div class="game-emoji">{{ game.icon }}</div>
          <div class="game-trend" :class="game.trend >= 0 ? 'trend-up' : 'trend-down'">
            <TrendingUp v-if="game.trend >= 0" :size="12" />
            <TrendingDown v-else :size="12" />
            {{ Math.abs(game.trend) }}%
          </div>
        </div>

        <div class="game-name">{{ game.name }}</div>
        <div class="game-type">{{ game.type }}</div>

        <div class="game-stats">
          <div class="gs-item">
            <Users :size="13" />
            <span>{{ game.players.toLocaleString() }}</span>
          </div>
          <div class="gs-item">
            <DollarSign :size="13" />
            <span>${{ (game.revenue / 1000).toFixed(0) }}K</span>
          </div>
        </div>

        <div class="popularity-wrap">
          <div class="pop-header">
            <span>{{ t('games.popularity') }}</span>
            <span class="pop-value">{{ game.popularity }}%</span>
          </div>
          <div class="pop-bar">
            <div
              class="pop-fill"
              :style="{
                width: game.popularity + '%',
                background: popularityColor(game.popularity)
              }"
            ></div>
          </div>
        </div>

        <button class="view-btn">
          {{ t('games.viewDetails') }}
          <ArrowRight :size="14" />
        </button>
      </div>
    </div>

    <!-- Leaderboard -->
    <div class="leaderboard glass-card animate-slide-up" style="animation-delay:560ms">
      <div class="section-header">
        <h3>{{ t('games.leaderboard') }}</h3>
        <span class="period-label">{{ t('games.thisMonth') }}</span>
      </div>
      <div class="lb-list">
        <div
          v-for="(game, i) in [...games].sort((a,b) => b.revenue - a.revenue)"
          :key="game.id"
          class="lb-row"
        >
          <div class="lb-rank" :class="{ 'rank-gold': i === 0, 'rank-silver': i === 1, 'rank-bronze': i === 2 }">
            {{ i < 3 ? ['🥇','🥈','🥉'][i] : i + 1 }}
          </div>
          <div class="lb-icon">{{ game.icon }}</div>
          <div class="lb-info">
            <span class="lb-name">{{ game.name }}</span>
            <span class="lb-type">{{ game.type }}</span>
          </div>
          <div class="lb-bar-wrap">
            <div class="lb-bar">
              <div
                class="lb-fill"
                :style="{
                  width: `${game.revenue / games.reduce((m, g) => Math.max(m, g.revenue), 0) * 100}%`,
                  background: i === 0 ? '#22c55e' : i === 1 ? '#3b82f6' : '#a855f7'
                }"
              ></div>
            </div>
          </div>
          <div class="lb-revenue">${{ game.revenue.toLocaleString() }}</div>
          <div class="lb-sessions">{{ game.sessions.toLocaleString() }} {{ t('games.sessions') }}</div>
        </div>
      </div>
    </div>

    <!-- Game Detail Modal -->
    <Transition name="modal">
      <div v-if="selectedGame" class="modal-overlay" @click.self="selectedGame = null">
        <div class="game-modal glass-card">
          <div class="game-modal-header">
            <div class="modal-game-icon">{{ selectedGame.icon }}</div>
            <div>
              <h3>{{ selectedGame.name }}</h3>
              <p>{{ selectedGame.type }}</p>
            </div>
            <button @click="selectedGame = null" class="modal-close">
              <X :size="18" />
            </button>
          </div>

          <div class="game-modal-stats">
            <div class="gms-item">
              <div class="gms-icon" style="background:rgba(34,197,94,0.15);color:#22c55e">
                <Users :size="16" />
              </div>
              <div class="gms-info">
                <div class="gms-val">{{ selectedGame.players.toLocaleString() }}</div>
                <div class="gms-label">{{ t('games.activePlayers') }}</div>
              </div>
            </div>
            <div class="gms-item">
              <div class="gms-icon" style="background:rgba(59,130,246,0.15);color:#3b82f6">
                <DollarSign :size="16" />
              </div>
              <div class="gms-info">
                <div class="gms-val">${{ selectedGame.revenue.toLocaleString() }}</div>
                <div class="gms-label">{{ t('games.monthlyRevenue') }}</div>
              </div>
            </div>
            <div class="gms-item">
              <div class="gms-icon" style="background:rgba(168,85,247,0.15);color:#a855f7">
                <Activity :size="16" />
              </div>
              <div class="gms-info">
                <div class="gms-val">{{ selectedGame.sessions.toLocaleString() }}</div>
                <div class="gms-label">{{ t('games.totalSessions') }}</div>
              </div>
            </div>
            <div class="gms-item">
              <div class="gms-icon" style="background:rgba(234,179,8,0.15);color:#eab308">
                <Percent :size="16" />
              </div>
              <div class="gms-info">
                <div class="gms-val">{{ selectedGame.rtp }}%</div>
                <div class="gms-label">{{ t('games.rtp') }}</div>
              </div>
            </div>
          </div>

          <div class="game-chart-preview">
            <div class="chart-preview-label">{{ t('games.weekTrend') }}</div>
            <div style="height: 140px">
              <LineChart
                :labels="['Mon','Tue','Wed','Thu','Fri','Sat','Sun']"
                :datasets="[{
                  label: 'Revenue',
                  data: generateTrend(selectedGame.revenue),
                  borderColor: '#22c55e',
                  backgroundColor: 'rgba(34,197,94,0.06)',
                  borderWidth: 2,
                  fill: true,
                  tension: 0.4,
                  pointRadius: 3
                }]"
              />
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { TrendingUp, TrendingDown, Users, DollarSign, ArrowRight, X, Activity, Percent } from 'lucide-vue-next'
import { useI18n } from '@/i18n'
import { games } from '@/data/mockData'
import LineChart from '@/components/charts/LineChart.vue'

const { t } = useI18n()
const selectedGame = ref(null)

function selectGame(game) {
  selectedGame.value = game
}

function popularityColor(p) {
  if (p >= 85) return '#22c55e'
  if (p >= 65) return '#3b82f6'
  if (p >= 45) return '#eab308'
  return '#ef4444'
}

function generateTrend(base) {
  return Array.from({ length: 7 }, () => Math.round(base / 30 * (0.8 + Math.random() * 0.4)))
}
</script>

<style scoped>
.games-view { display: flex; flex-direction: column; gap: 20px; }

.page-header { display: flex; align-items: flex-start; justify-content: space-between; }
.page-header h2 { font-size: 22px; font-weight: 800; color: var(--text-primary); }
.page-sub { font-size: 13px; color: var(--text-muted); margin-top: 2px; }

.games-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.game-card {
  padding: 20px;
  cursor: pointer;
  transition: var(--transition-slow);
  position: relative;
  overflow: hidden;
}

.game-card::after {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at top left, var(--accent-glow), transparent 60%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.game-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--border-hover);
}

.game-card:hover::after { opacity: 0.4; }

.game-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 12px;
}

.game-emoji {
  font-size: 36px;
  line-height: 1;
  filter: drop-shadow(0 4px 8px rgba(0,0,0,0.3));
}

.game-trend {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 20px;
}
.trend-up { background: rgba(34,197,94,0.1); color: #22c55e; }
.trend-down { background: rgba(239,68,68,0.1); color: #ef4444; }

.game-name { font-size: 16px; font-weight: 800; color: var(--text-primary); margin-bottom: 2px; }
.game-type { font-size: 12px; color: var(--text-muted); margin-bottom: 14px; }

.game-stats {
  display: flex;
  gap: 16px;
  margin-bottom: 14px;
}

.gs-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
}

.popularity-wrap { margin-bottom: 14px; }

.pop-header {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-muted);
  margin-bottom: 5px;
}

.pop-value { font-weight: 700; }

.pop-bar {
  height: 5px;
  background: var(--bg-primary);
  border-radius: 3px;
  overflow: hidden;
}

.pop-fill {
  height: 100%;
  border-radius: 3px;
  opacity: 0.85;
  transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}

.view-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: 9px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: var(--transition);
}
.view-btn:hover { background: var(--accent-dim); color: var(--accent); border-color: rgba(34,197,94,0.3); }

/* Leaderboard */
.leaderboard { padding: 20px; }

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.section-header h3 { font-size: 15px; font-weight: 700; color: var(--text-primary); }
.period-label { font-size: 12px; color: var(--text-muted); background: var(--bg-primary); border: 1px solid var(--border); padding: 3px 10px; border-radius: 20px; }

.lb-list { display: flex; flex-direction: column; gap: 10px; }

.lb-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: var(--radius-md);
  transition: var(--transition);
}
.lb-row:hover { background: var(--bg-hover); }

.lb-rank { width: 28px; text-align: center; font-size: 16px; }
.rank-gold { filter: drop-shadow(0 0 4px rgba(234,179,8,0.5)); }
.rank-silver { filter: drop-shadow(0 0 4px rgba(148,163,184,0.4)); }
.rank-bronze { filter: drop-shadow(0 0 4px rgba(197,111,34,0.4)); }

.lb-icon { font-size: 22px; }

.lb-info { min-width: 120px; }
.lb-name { font-size: 14px; font-weight: 700; color: var(--text-primary); display: block; }
.lb-type { font-size: 11px; color: var(--text-muted); }

.lb-bar-wrap { flex: 1; }
.lb-bar { height: 6px; background: var(--bg-primary); border-radius: 3px; overflow: hidden; }
.lb-fill { height: 100%; border-radius: 3px; opacity: 0.8; transition: width 1s cubic-bezier(0.4, 0, 0.2, 1); }

.lb-revenue { font-size: 14px; font-weight: 800; color: var(--text-primary); min-width: 90px; text-align: right; }
.lb-sessions { font-size: 11px; color: var(--text-muted); min-width: 100px; text-align: right; }

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.65);
  backdrop-filter: blur(6px);
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.game-modal {
  width: 100%;
  max-width: 560px;
  padding: 24px;
  box-shadow: var(--shadow-lg);
}

.game-modal-header {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 20px;
}

.modal-game-icon { font-size: 40px; }
.game-modal-header h3 { font-size: 18px; font-weight: 800; color: var(--text-primary); }
.game-modal-header p { font-size: 13px; color: var(--text-muted); }

.modal-close {
  margin-left: auto;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  cursor: pointer;
  transition: var(--transition);
}
.modal-close:hover { background: var(--bg-hover); color: var(--text-primary); }

.game-modal-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 20px;
}

.gms-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  background: var(--bg-primary);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
}

.gms-icon {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.gms-val { font-size: 16px; font-weight: 800; color: var(--text-primary); }
.gms-label { font-size: 11px; color: var(--text-muted); }

.game-chart-preview { padding-top: 4px; }
.chart-preview-label { font-size: 12px; font-weight: 600; color: var(--text-muted); margin-bottom: 10px; }

.modal-enter-active, .modal-leave-active { transition: all 0.25s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; transform: scale(0.95); }

@media (max-width: 1100px) { .games-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 680px) { .games-grid { grid-template-columns: 1fr; } }
</style>
