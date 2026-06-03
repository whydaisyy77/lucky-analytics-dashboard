<template>
  <div class="players-view">
    <div class="page-header animate-slide-up">
      <div>
        <h2>{{ t('players.title') }}</h2>
        <p class="page-sub">{{ t('players.subtitle') }}</p>
      </div>
      <div class="header-actions">
        <div class="stats-mini">
          <span class="mini-stat">
            <span class="mini-val">{{ players.length }}</span>
            <span class="mini-label">{{ t('players.total') }}</span>
          </span>
          <span class="mini-divider"></span>
          <span class="mini-stat">
            <span class="mini-val text-accent">{{ players.filter(p => p.status === 'VIP').length }}</span>
            <span class="mini-label">{{ t('players.vip') }}</span>
          </span>
          <span class="mini-divider"></span>
          <span class="mini-stat">
            <span class="mini-val" style="color:#3b82f6">{{ players.filter(p => p.status === 'Active').length }}</span>
            <span class="mini-label">{{ t('players.active') }}</span>
          </span>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="filters-bar glass-card animate-slide-up" style="animation-delay:80ms">
      <div class="search-wrap">
        <Search :size="16" class="search-icon" />
        <input
          v-model="searchQuery"
          :placeholder="t('players.searchPlaceholder')"
          class="search-input"
        />
        <button v-if="searchQuery" @click="searchQuery = ''" class="clear-btn">
          <X :size="14" />
        </button>
      </div>

      <div class="filter-group">
        <select v-model="countryFilter" class="filter-select">
          <option value="">{{ t('players.allCountries') }}</option>
          <option v-for="c in uniqueCountries" :key="c" :value="c">{{ c }}</option>
        </select>

        <select v-model="statusFilter" class="filter-select">
          <option value="">{{ t('players.allStatuses') }}</option>
          <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
        </select>

        <button v-if="hasFilters" @click="clearFilters" class="clear-filters-btn">
          <FilterX :size="14" />
          {{ t('players.clear') }}
        </button>
      </div>

      <div class="result-count">
        <span>{{ filteredPlayers.length }} {{ t('players.found') }}</span>
      </div>
    </div>

    <!-- Table -->
    <div class="table-card glass-card animate-slide-up" style="animation-delay:160ms">
      <div v-if="loading" class="table-loading">
        <div class="skeleton-row" v-for="i in 8" :key="i">
          <div class="skeleton" style="width:40px;height:16px"></div>
          <div class="skeleton" style="width:140px;height:16px"></div>
          <div class="skeleton" style="width:100px;height:16px"></div>
          <div class="skeleton" style="width:80px;height:16px"></div>
          <div class="skeleton" style="width:70px;height:16px"></div>
        </div>
      </div>

      <table v-else class="data-table">
        <thead>
          <tr>
            <th @click="sortBy('id')" :class="{ 'sort-active': sort.key === 'id' }">
              <span>{{ t('players.id') }}</span> <SortIcon :asc="sort.asc" v-if="sort.key === 'id'" />
            </th>
            <th>{{ t('players.player') }}</th>
            <th @click="sortBy('country')" :class="{ 'sort-active': sort.key === 'country' }">
              <span>{{ t('players.country') }}</span> <SortIcon :asc="sort.asc" v-if="sort.key === 'country'" />
            </th>
            <th @click="sortBy('deposit')" :class="{ 'sort-active': sort.key === 'deposit' }">
              <span>{{ t('players.deposit') }}</span> <SortIcon :asc="sort.asc" v-if="sort.key === 'deposit'" />
            </th>
            <th>{{ t('players.status') }}</th>
            <th>{{ t('players.registered') }}</th>
          </tr>
        </thead>
        <tbody>
          <TransitionGroup name="table-row" tag="tbody">
            <tr
              v-for="player in paginatedPlayers"
              :key="player.id"
              class="table-row"
              @click="selectedPlayer = player"
            >
              <td class="id-cell">{{ player.id }}</td>
              <td class="player-cell">
                <div class="player-info">
                  <div class="player-avatar">{{ player.username[0].toUpperCase() }}</div>
                  <div>
                    <div class="player-name">{{ player.username }}</div>
                    <div class="player-real">{{ player.name }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div class="country-cell">
                  <span class="flag-emoji">{{ getFlag(player.country) }}</span>
                  {{ player.country }}
                </div>
              </td>
              <td class="amount-cell">${{ player.deposit.toLocaleString() }}</td>
              <td>
                <span class="badge" :class="statusClass(player.status)">{{ player.status }}</span>
              </td>
              <td class="date-cell">{{ formatDate(player.registeredAt) }}</td>
            </tr>
          </TransitionGroup>
        </tbody>
      </table>

      <div v-if="!loading && filteredPlayers.length === 0" class="empty-state">
        <Users :size="40" />
        <h3>{{ t('players.noTitle') }}</h3>
        <p>{{ t('players.noDesc') }}</p>
        <button @click="clearFilters" class="reset-btn">{{ t('players.resetFilters') }}</button>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="pagination">
        <button @click="page = Math.max(1, page - 1)" :disabled="page === 1" class="page-btn">
          <ChevronLeft :size="16" />
        </button>
        <button
          v-for="p in visiblePages"
          :key="p"
          @click="page = p"
          class="page-btn"
          :class="{ 'page-btn-active': page === p, 'page-ellipsis': p === '...' }"
          :disabled="p === '...'"
        >{{ p }}</button>
        <button @click="page = Math.min(totalPages, page + 1)" :disabled="page === totalPages" class="page-btn">
          <ChevronRight :size="16" />
        </button>
        <span class="page-info">{{ (page - 1) * perPage + 1 }}–{{ Math.min(page * perPage, filteredPlayers.length) }} of {{ filteredPlayers.length }}</span>
      </div>
    </div>

    <!-- Player Detail Modal -->
    <Transition name="modal">
      <div v-if="selectedPlayer" class="modal-overlay" @click.self="selectedPlayer = null">
        <div class="player-modal glass-card">
          <div class="modal-header">
            <div class="modal-avatar">{{ selectedPlayer.username[0].toUpperCase() }}</div>
            <div>
              <h3>{{ selectedPlayer.username }}</h3>
              <p>{{ selectedPlayer.name }}</p>
            </div>
            <button @click="selectedPlayer = null" class="modal-close">
              <X :size="18" />
            </button>
          </div>
          <div class="modal-stats">
            <div class="modal-stat">
              <span class="ms-label">{{ t('players.country') }}</span>
              <span class="ms-value">{{ getFlag(selectedPlayer.country) }} {{ selectedPlayer.country }}</span>
            </div>
            <div class="modal-stat">
              <span class="ms-label">{{ t('players.deposit') }}</span>
              <span class="ms-value text-accent">${{ selectedPlayer.deposit.toLocaleString() }}</span>
            </div>
            <div class="modal-stat">
              <span class="ms-label">{{ t('players.status') }}</span>
              <span class="badge" :class="statusClass(selectedPlayer.status)">{{ selectedPlayer.status }}</span>
            </div>
            <div class="modal-stat">
              <span class="ms-label">Total Bets</span>
              <span class="ms-value">${{ selectedPlayer.totalBets.toLocaleString() }}</span>
            </div>
            <div class="modal-stat">
              <span class="ms-label">Player ID</span>
              <span class="ms-value font-mono">{{ selectedPlayer.id }}</span>
            </div>
            <div class="modal-stat">
              <span class="ms-label">Registered</span>
              <span class="ms-value">{{ formatDate(selectedPlayer.registeredAt) }}</span>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, watch, h } from 'vue'
import { Search, X, FilterX, Users, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { useI18n } from '@/i18n'
import { players as allPlayers } from '@/data/mockData'

const { t } = useI18n()

const players = allPlayers
const searchQuery = ref('')
const countryFilter = ref('')
const statusFilter = ref('')
const page = ref(1)
const perPage = 10
const loading = ref(false)
const selectedPlayer = ref(null)
const sort = ref({ key: 'id', asc: true })

const countryFlags = { Ukraine: '🇺🇦', Poland: '🇵🇱', Germany: '🇩🇪', Spain: '🇪🇸', Canada: '🇨🇦', France: '🇫🇷', Italy: '🇮🇹', Brazil: '🇧🇷', Mexico: '🇲🇽', Austria: '🇦🇹' }
const getFlag = (country) => countryFlags[country] || '🌍'

const uniqueCountries = [...new Set(players.map(p => p.country))].sort()
const statuses = [...new Set(players.map(p => p.status))].sort()

const hasFilters = computed(() => searchQuery.value || countryFilter.value || statusFilter.value)

const filteredPlayers = computed(() => {
  let list = players
  const q = searchQuery.value.toLowerCase()
  if (q) list = list.filter(p => p.username.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.country.toLowerCase().includes(q) || p.id.toLowerCase().includes(q))
  if (countryFilter.value) list = list.filter(p => p.country === countryFilter.value)
  if (statusFilter.value) list = list.filter(p => p.status === statusFilter.value)

  list = [...list].sort((a, b) => {
    let va = a[sort.value.key], vb = b[sort.value.key]
    if (typeof va === 'string') va = va.toLowerCase(), vb = vb.toLowerCase()
    return sort.value.asc ? (va < vb ? -1 : 1) : (va > vb ? -1 : 1)
  })
  return list
})

watch(filteredPlayers, () => { page.value = 1 })

const totalPages = computed(() => Math.ceil(filteredPlayers.value.length / perPage))

const paginatedPlayers = computed(() => {
  const start = (page.value - 1) * perPage
  return filteredPlayers.value.slice(start, start + perPage)
})

const visiblePages = computed(() => {
  const pages = []
  const total = totalPages.value
  const cur = page.value
  if (total <= 7) { for (let i = 1; i <= total; i++) pages.push(i) }
  else {
    pages.push(1)
    if (cur > 3) pages.push('...')
    for (let i = Math.max(2, cur - 1); i <= Math.min(total - 1, cur + 1); i++) pages.push(i)
    if (cur < total - 2) pages.push('...')
    pages.push(total)
  }
  return pages
})

function sortBy(key) {
  if (sort.value.key === key) sort.value.asc = !sort.value.asc
  else sort.value = { key, asc: true }
}

function clearFilters() {
  searchQuery.value = ''
  countryFilter.value = ''
  statusFilter.value = ''
}

function statusClass(s) {
  return { Active: 'badge-success', VIP: 'badge-vip', Inactive: 'badge-pending', Banned: 'badge-failed', New: 'badge-new' }[s] || 'badge-new'
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const SortIcon = ({ asc }) => h('svg', { width: 12, height: 12, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5 },
  [h('path', { d: asc ? 'M12 19V5M5 12l7-7 7 7' : 'M12 5v14M19 12l-7 7-7-7' })]
)
</script>

<style scoped>
.players-view { display: flex; flex-direction: column; gap: 20px; }

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.page-header h2 {
  font-size: 22px;
  font-weight: 800;
  color: var(--text-primary);
}

.page-sub { font-size: 13px; color: var(--text-muted); margin-top: 2px; }

.stats-mini {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: 8px 16px;
}

.mini-stat { display: flex; flex-direction: column; align-items: center; }
.mini-val { font-size: 16px; font-weight: 800; color: var(--text-primary); }
.mini-label { font-size: 10px; color: var(--text-muted); }
.mini-divider { width: 1px; height: 24px; background: var(--border); }

.filters-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  flex-wrap: wrap;
}

.search-wrap {
  position: relative;
  flex: 1;
  min-width: 200px;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 12px;
  color: var(--text-muted);
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 9px 12px 9px 38px;
  background: var(--bg-primary);
  border: 1.5px solid var(--border);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  font-size: 14px;
  transition: var(--transition);
}

.search-input:focus { border-color: var(--accent); }
.search-input::placeholder { color: var(--text-muted); }

.clear-btn {
  position: absolute;
  right: 10px;
  color: var(--text-muted);
  cursor: pointer;
  display: flex;
}

.filter-group { display: flex; gap: 8px; align-items: center; }

.filter-select {
  padding: 9px 28px 9px 12px;
  background: var(--bg-primary);
  border: 1.5px solid var(--border);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  font-size: 13px;
  cursor: pointer;
  transition: var(--transition);
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
}

.filter-select:focus { border-color: var(--accent); outline: none; }

.clear-filters-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 8px 14px;
  background: rgba(239,68,68,0.1);
  color: #ef4444;
  border-radius: var(--radius-md);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition);
}

.clear-filters-btn:hover { background: rgba(239,68,68,0.2); }

.result-count { margin-left: auto; font-size: 12px; color: var(--text-muted); }

.table-card { overflow: hidden; }

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th {
  padding: 12px 16px;
  text-align: left;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: var(--text-muted);
  background: var(--bg-primary);
  cursor: pointer;
  transition: var(--transition);
  user-select: none;
  white-space: nowrap;
}

.data-table th:hover { color: var(--text-primary); }
.data-table th.sort-active { color: var(--accent); }

.data-table th, .data-table td {
  border-bottom: 1px solid var(--border);
}

.table-row {
  transition: var(--transition);
  cursor: pointer;
}

.table-row:hover { background: var(--bg-hover); }
.table-row:last-child td { border-bottom: none; }

.data-table td {
  padding: 12px 16px;
  font-size: 13px;
  color: var(--text-primary);
}

.id-cell { font-family: monospace; font-size: 12px; color: var(--text-muted); }

.player-cell { padding: 8px 16px; }

.player-info { display: flex; align-items: center; gap: 10px; }

.player-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--accent-dim);
  color: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}

.player-name { font-size: 13px; font-weight: 600; color: var(--text-primary); }
.player-real { font-size: 11px; color: var(--text-muted); }

.country-cell { display: flex; align-items: center; gap: 6px; font-size: 13px; }
.flag-emoji { font-size: 16px; }

.amount-cell { font-weight: 700; color: var(--accent); }
.date-cell { font-size: 12px; color: var(--text-muted); }

.table-loading { padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.skeleton-row { display: flex; gap: 40px; align-items: center; padding: 8px 0; }

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 60px 24px;
  color: var(--text-muted);
  text-align: center;
}

.empty-state h3 { font-size: 16px; font-weight: 700; color: var(--text-secondary); }
.empty-state p { font-size: 13px; }

.reset-btn {
  margin-top: 8px;
  padding: 8px 20px;
  background: var(--accent-dim);
  color: var(--accent);
  border-radius: var(--radius-md);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition);
}
.reset-btn:hover { background: rgba(34,197,94,0.2); }

.pagination {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 12px 16px;
  border-top: 1px solid var(--border);
  justify-content: center;
}

.page-btn {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: var(--transition);
}

.page-btn:hover:not(:disabled) { background: var(--bg-hover); color: var(--text-primary); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-btn-active { background: var(--accent-dim) !important; color: var(--accent) !important; }
.page-ellipsis { cursor: default !important; }

.page-info { margin-left: 8px; font-size: 12px; color: var(--text-muted); }

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  backdrop-filter: blur(4px);
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.player-modal {
  width: 100%;
  max-width: 480px;
  padding: 24px;
  box-shadow: var(--shadow-lg);
}

.modal-header {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 20px;
}

.modal-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--accent-dim);
  color: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 800;
  border: 2px solid var(--accent);
  flex-shrink: 0;
}

.modal-header h3 { font-size: 17px; font-weight: 700; color: var(--text-primary); }
.modal-header p { font-size: 13px; color: var(--text-muted); }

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

.modal-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.modal-stat {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background: var(--bg-primary);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
}

.ms-label { font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
.ms-value { font-size: 14px; font-weight: 700; color: var(--text-primary); }
.font-mono { font-family: monospace; }

.modal-enter-active, .modal-leave-active { transition: all 0.25s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; transform: scale(0.95); }

.table-row-enter-active { transition: all 0.3s ease; }
.table-row-enter-from { opacity: 0; transform: translateX(-10px); }
</style>
