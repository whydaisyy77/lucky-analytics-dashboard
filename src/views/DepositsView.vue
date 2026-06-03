<template>
  <div class="deposits-view">
    <div class="page-header animate-slide-up">
      <div>
        <h2>{{ t('deposits.title') }}</h2>
        <p class="page-sub">{{ t('deposits.subtitle') }}</p>
      </div>
      <div class="summary-chips">
        <div class="sum-chip chip-success">
          <CheckCircle :size="14" />
          <span>{{ t('deposits.success') }}: {{ statusCounts.Success }}</span>
        </div>
        <div class="sum-chip chip-pending">
          <Clock :size="14" />
          <span>{{ t('deposits.pending') }}: {{ statusCounts.Pending }}</span>
        </div>
        <div class="sum-chip chip-failed">
          <XCircle :size="14" />
          <span>{{ t('deposits.failed') }}: {{ statusCounts.Failed }}</span>
        </div>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="deposit-summary animate-slide-up" style="animation-delay:80ms">
      <div class="ds-card glass-card" v-for="s in summaryStats" :key="s.label">
        <div class="ds-icon" :style="{ background: s.color + '18', color: s.color }">
          <component :is="s.icon" :size="18" />
        </div>
        <div class="ds-info">
          <div class="ds-value" :style="{ color: s.color }">{{ s.value }}</div>
          <div class="ds-label">{{ s.label }}</div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="filters-bar glass-card animate-slide-up" style="animation-delay:160ms">
      <div class="search-wrap">
        <Search :size="16" class="search-icon" />
        <input v-model="searchQuery" :placeholder="t('deposits.searchPlaceholder')" class="search-input" />
      </div>

      <div class="status-tabs">
        <button
          v-for="tab in statusTabs"
          :key="tab.key"
          @click="statusFilter = tab.key"
          class="status-tab"
          :class="{
            'tab-active': statusFilter === tab.key,
            [`tab-${tab.cssKey}`]: true
          }"
        >{{ tab.label }}</button>
      </div>

      <div class="method-filter">
        <select v-model="methodFilter" class="filter-select">
          <option value="">{{ t('deposits.allMethods') }}</option>
          <option v-for="m in methods" :key="m" :value="m">{{ m }}</option>
        </select>
      </div>

      <span class="result-count">{{ filteredDeposits.length }} {{ t('deposits.results') }}</span>
    </div>

    <!-- Table -->
    <div class="table-card glass-card animate-slide-up" style="animation-delay:240ms">
      <table class="data-table">
        <thead>
          <tr>
            <th>{{ t('deposits.id') }}</th>
            <th @click="sortBy('date')" :class="{ 'sort-active': sort.key === 'date' }">{{ t('deposits.date') }}</th>
            <th>{{ t('deposits.player') }}</th>
            <th>{{ t('deposits.method') }}</th>
            <th @click="sortBy('amount')" :class="{ 'sort-active': sort.key === 'amount' }">{{ t('deposits.amount') }}</th>
            <th>{{ t('deposits.status') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="dep in paginatedDeposits"
            :key="dep.id"
            class="table-row"
          >
            <td class="id-cell">{{ dep.id }}</td>
            <td class="date-cell">
              <div>{{ formatDate(dep.date) }}</div>
              <div class="time-sub">{{ formatTime(dep.date) }}</div>
            </td>
            <td>
              <div class="player-info">
                <div class="p-avatar">{{ dep.player[0].toUpperCase() }}</div>
                <div>
                  <div class="p-name">{{ dep.player }}</div>
                  <div class="p-country">{{ dep.country }}</div>
                </div>
              </div>
            </td>
            <td>
              <div class="method-cell">
                <span class="method-icon">{{ methodIcon(dep.method) }}</span>
                {{ dep.method }}
              </div>
            </td>
            <td class="amount-cell">
              <span :class="{ 'amount-success': dep.status === 'Success', 'amount-failed': dep.status === 'Failed' }">
                ${{ dep.amount.toLocaleString() }}
              </span>
            </td>
            <td>
              <span class="badge" :class="statusClass(dep.status)">
                <component :is="statusIcon(dep.status)" :size="10" />
                {{ dep.status }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="filteredDeposits.length === 0" class="empty-state">
        <CreditCard :size="40" />
        <h3>{{ t('deposits.noTitle') }}</h3>
        <p>{{ t('deposits.noDesc') }}</p>
      </div>

      <div v-if="totalPages > 1" class="pagination">
        <button @click="page = Math.max(1, page - 1)" :disabled="page === 1" class="page-btn">
          <ChevronLeft :size="16" />
        </button>
        <button
          v-for="p in visiblePages"
          :key="p"
          @click="typeof p === 'number' && (page = p)"
          class="page-btn"
          :class="{ 'page-btn-active': page === p, 'page-ellipsis': p === '...' }"
          :disabled="p === '...'"
        >{{ p }}</button>
        <button @click="page = Math.min(totalPages, page + 1)" :disabled="page === totalPages" class="page-btn">
          <ChevronRight :size="16" />
        </button>
        <span class="page-info">{{ (page - 1) * perPage + 1 }}–{{ Math.min(page * perPage, filteredDeposits.length) }} of {{ filteredDeposits.length }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { Search, CheckCircle, Clock, XCircle, CreditCard, ChevronLeft, ChevronRight, DollarSign, TrendingUp, Activity } from 'lucide-vue-next'
import { useI18n } from '@/i18n'
import { deposits as allDeposits } from '@/data/mockData'

const { t } = useI18n()
const deposits = allDeposits
const searchQuery = ref('')
const statusFilter = ref('')
const methodFilter = ref('')
const page = ref(1)
const perPage = 12
const sort = ref({ key: 'date', asc: false })

const methods = [...new Set(deposits.map(d => d.method))].sort()

const statusCounts = computed(() => ({
  Success: deposits.filter(d => d.status === 'Success').length,
  Pending: deposits.filter(d => d.status === 'Pending').length,
  Failed: deposits.filter(d => d.status === 'Failed').length
}))

const totalDeposited = computed(() =>
  deposits.filter(d => d.status === 'Success').reduce((s, d) => s + d.amount, 0)
)
const avgDeposit = computed(() =>
  Math.round(deposits.filter(d => d.status === 'Success').reduce((s, d) => s + d.amount, 0) / statusCounts.value.Success)
)

const statusTabs = computed(() => [
  { key: '', label: t('deposits.all'), cssKey: 'all' },
  { key: 'Success', label: t('deposits.success'), cssKey: 'success' },
  { key: 'Pending', label: t('deposits.pending'), cssKey: 'pending' },
  { key: 'Failed', label: t('deposits.failed'), cssKey: 'failed' }
])

const summaryStats = computed(() => [
  { label: t('deposits.totalDeposited'), value: '$' + totalDeposited.value.toLocaleString(), color: '#22c55e', icon: DollarSign },
  { label: t('deposits.avgDeposit'), value: '$' + avgDeposit.value.toLocaleString(), color: '#3b82f6', icon: TrendingUp },
  { label: t('deposits.successRate'), value: ((statusCounts.value.Success / deposits.length) * 100).toFixed(1) + '%', color: '#a855f7', icon: Activity }
])

const filteredDeposits = computed(() => {
  let list = deposits
  const q = searchQuery.value.toLowerCase()
  if (q) list = list.filter(d => d.player.toLowerCase().includes(q) || d.id.toLowerCase().includes(q))
  if (statusFilter.value) list = list.filter(d => d.status === statusFilter.value)
  if (methodFilter.value) list = list.filter(d => d.method === methodFilter.value)

  return [...list].sort((a, b) => {
    const va = a[sort.value.key], vb = b[sort.value.key]
    return sort.value.asc ? (va < vb ? -1 : 1) : (va > vb ? -1 : 1)
  })
})

watch(filteredDeposits, () => { page.value = 1 })

const totalPages = computed(() => Math.ceil(filteredDeposits.value.length / perPage))

const paginatedDeposits = computed(() => {
  const start = (page.value - 1) * perPage
  return filteredDeposits.value.slice(start, start + perPage)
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
  else sort.value = { key, asc: false }
}

function statusClass(s) {
  return { Success: 'badge-success', Pending: 'badge-pending', Failed: 'badge-failed' }[s] || ''
}

function statusIcon(s) {
  return { Success: CheckCircle, Pending: Clock, Failed: XCircle }[s] || CheckCircle
}

function methodIcon(m) {
  const icons = { Visa: '💳', Mastercard: '💳', Crypto: '₿', PayPal: '🅿', 'Bank Transfer': '🏦', Skrill: '💰', Neteller: '💰' }
  return icons[m] || '💳'
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}
</script>

<style scoped>
.deposits-view { display: flex; flex-direction: column; gap: 20px; }

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.page-header h2 { font-size: 22px; font-weight: 800; color: var(--text-primary); }
.page-sub { font-size: 13px; color: var(--text-muted); margin-top: 2px; }

.summary-chips { display: flex; gap: 8px; flex-wrap: wrap; }

.sum-chip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  border: 1px solid;
}

.chip-success { background: rgba(34,197,94,0.1); color: #22c55e; border-color: rgba(34,197,94,0.25); }
.chip-pending { background: rgba(234,179,8,0.1); color: #eab308; border-color: rgba(234,179,8,0.25); }
.chip-failed { background: rgba(239,68,68,0.1); color: #ef4444; border-color: rgba(239,68,68,0.25); }

.deposit-summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.ds-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
}

.ds-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ds-value { font-size: 20px; font-weight: 800; }
.ds-label { font-size: 12px; color: var(--text-muted); }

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

.search-icon { position: absolute; left: 12px; color: var(--text-muted); pointer-events: none; }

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

.status-tabs { display: flex; gap: 4px; }

.status-tab {
  padding: 7px 14px;
  border-radius: var(--radius-md);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-muted);
  cursor: pointer;
  transition: var(--transition);
}
.status-tab:hover { background: var(--bg-hover); color: var(--text-primary); }
.tab-active { background: var(--accent-dim) !important; color: var(--accent) !important; }
.tab-success.tab-active { background: rgba(34,197,94,0.15) !important; color: #22c55e !important; }
.tab-pending.tab-active { background: rgba(234,179,8,0.15) !important; color: #eab308 !important; }
.tab-failed.tab-active { background: rgba(239,68,68,0.15) !important; color: #ef4444 !important; }

.filter-select {
  padding: 9px 28px 9px 12px;
  background: var(--bg-primary);
  border: 1.5px solid var(--border);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  font-size: 13px;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
}
.filter-select:focus { border-color: var(--accent); outline: none; }

.result-count { font-size: 12px; color: var(--text-muted); margin-left: auto; }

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
  border-bottom: 1px solid var(--border);
}
.data-table th:hover { color: var(--text-primary); }
.sort-active { color: var(--accent) !important; }

.data-table td {
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  font-size: 13px;
}

.table-row { transition: var(--transition); cursor: default; }
.table-row:hover { background: var(--bg-hover); }
.table-row:last-child td { border-bottom: none; }

.id-cell { font-family: monospace; font-size: 11px; color: var(--text-muted); }

.date-cell { color: var(--text-primary); font-size: 13px; }
.time-sub { font-size: 11px; color: var(--text-muted); margin-top: 1px; }

.player-info { display: flex; align-items: center; gap: 8px; }

.p-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.p-name { font-size: 13px; font-weight: 600; color: var(--text-primary); }
.p-country { font-size: 11px; color: var(--text-muted); }

.method-cell { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--text-secondary); }
.method-icon { font-size: 14px; }

.amount-cell { font-weight: 800; }
.amount-success { color: #22c55e; }
.amount-failed { color: #ef4444; text-decoration: line-through; opacity: 0.7; }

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
.page-info { margin-left: 8px; font-size: 12px; color: var(--text-muted); }
</style>
