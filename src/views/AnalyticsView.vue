<template>
  <div class="analytics-view">
    <div class="page-header animate-slide-up">
      <div>
        <h2>{{ t('analytics.title') }}</h2>
        <p class="page-sub">{{ t('analytics.subtitle') }}</p>
      </div>
      <div class="time-range-selector">
        <button
          v-for="r in timeRanges"
          :key="r"
          @click="selectedRange = r"
          class="range-btn"
          :class="{ active: selectedRange === r }"
        >{{ r }}</button>
      </div>
    </div>

    <!-- KPI Row -->
    <div class="kpi-row animate-slide-up" style="animation-delay:80ms">
      <div v-for="kpi in kpis" :key="kpi.label" class="kpi-card glass-card">
        <div class="kpi-top">
          <span class="kpi-label">{{ kpi.label }}</span>
          <span class="kpi-change" :class="kpi.change >= 0 ? 'positive' : 'negative'">
            {{ kpi.change >= 0 ? '+' : '' }}{{ kpi.change }}%
          </span>
        </div>
        <div class="kpi-value">{{ kpi.value }}</div>
        <div class="kpi-sparkline">
          <svg :width="80" :height="30" viewBox="0 0 80 30">
            <polyline
              :points="sparklinePoints(kpi.spark)"
              fill="none"
              :stroke="kpi.change >= 0 ? '#22c55e' : '#ef4444'"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>

    <!-- Revenue + Registrations -->
    <div class="charts-row animate-slide-up" style="animation-delay:160ms">
      <div class="chart-card glass-card">
        <div class="chart-header">
          <div>
            <h3>{{ t('analytics.revenueByMonth') }}</h3>
            <p class="chart-sub">{{ t('analytics.revenueByMonthDesc') }}</p>
          </div>
          <div class="chart-total">
            <span class="ct-value">$2.86M</span>
            <span class="ct-label">{{ t('analytics.total2025') }}</span>
          </div>
        </div>
        <div class="chart-body">
          <LineChart
            :labels="analyticsData.months"
            :datasets="revenueDatasets"
          />
        </div>
      </div>

      <div class="chart-card glass-card">
        <div class="chart-header">
          <div>
            <h3>{{ t('analytics.registrationsByMonth') }}</h3>
            <p class="chart-sub">{{ t('analytics.registrationsByMonthDesc') }}</p>
          </div>
          <div class="chart-total">
            <span class="ct-value">17.65K</span>
            <span class="ct-label">{{ t('analytics.total2025') }}</span>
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

    <!-- Second Row -->
    <div class="charts-row animate-slide-up" style="animation-delay:240ms">
      <div class="chart-card glass-card">
        <div class="chart-header">
          <div>
            <h3>{{ t('analytics.conversionRate') }}</h3>
            <p class="chart-sub">{{ t('analytics.conversionRateDesc') }}</p>
          </div>
        </div>
        <div class="chart-body">
          <LineChart
            :labels="analyticsData.months"
            :datasets="conversionDatasets"
          />
        </div>
      </div>

      <div class="chart-card glass-card">
        <div class="chart-header">
          <div>
            <h3>{{ t('analytics.playerRetention') }}</h3>
            <p class="chart-sub">{{ t('analytics.playerRetentionDesc') }}</p>
          </div>
        </div>
        <div class="chart-body">
          <BarChart
            :labels="analyticsData.months"
            :datasets="retentionDatasets"
          />
        </div>
      </div>
    </div>

    <!-- Third Row -->
    <div class="charts-row animate-slide-up" style="animation-delay:320ms">
      <div class="chart-card glass-card">
        <div class="chart-header">
          <div>
            <h3>{{ t('analytics.avgDeposit') }}</h3>
            <p class="chart-sub">{{ t('analytics.avgDepositDesc') }}</p>
          </div>
        </div>
        <div class="chart-body">
          <LineChart
            :labels="analyticsData.months"
            :datasets="avgDepositDatasets"
          />
        </div>
      </div>

      <div class="chart-card glass-card">
        <div class="chart-header">
          <div>
            <h3>{{ t('analytics.topCountries') }}</h3>
            <p class="chart-sub">{{ t('analytics.topCountriesDesc') }}</p>
          </div>
        </div>
        <div class="chart-body">
          <DoughnutChart
            :labels="analyticsData.topCountries.map(c => c.name)"
            :datasets="countriesDatasets"
          />
        </div>
      </div>
    </div>

    <!-- Detailed Stats Table -->
    <div class="stats-table-card glass-card animate-slide-up" style="animation-delay:400ms">
      <div class="section-header">
        <h3>{{ t('analytics.monthlyBreakdown') }}</h3>
        <button class="export-btn">
          <Download :size="14" />
          {{ t('analytics.exportCSV') }}
        </button>
      </div>
      <table class="data-table">
        <thead>
          <tr>
            <th>{{ t('analytics.month') }}</th>
            <th>{{ t('analytics.revenue') }}</th>
            <th>{{ t('analytics.registrations') }}</th>
            <th>{{ t('analytics.avgDep') }}</th>
            <th>{{ t('analytics.conversion') }}</th>
            <th>{{ t('analytics.retention') }}</th>
            <th>{{ t('analytics.growth') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(month, i) in analyticsData.months" :key="month" class="table-row">
            <td class="month-cell">{{ month }} 2025</td>
            <td class="amount-cell">${{ analyticsData.revenueByMonth[i].toLocaleString() }}</td>
            <td>{{ analyticsData.registrationsByMonth[i].toLocaleString() }}</td>
            <td>${{ analyticsData.avgDeposit[i] }}</td>
            <td>
              <span class="metric-val">{{ analyticsData.conversionRate[i] }}%</span>
            </td>
            <td>
              <div class="retention-bar">
                <div class="rb-fill" :style="{ width: analyticsData.playerRetention[i] + '%' }"></div>
                <span>{{ analyticsData.playerRetention[i] }}%</span>
              </div>
            </td>
            <td>
              <span v-if="i > 0" :class="growthClass(i)">
                {{ growth(i) }}
              </span>
              <span v-else class="text-muted">—</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Download } from 'lucide-vue-next'
import LineChart from '@/components/charts/LineChart.vue'
import BarChart from '@/components/charts/BarChart.vue'
import DoughnutChart from '@/components/charts/DoughnutChart.vue'
import { useI18n } from '@/i18n'
import { analyticsData } from '@/data/mockData'

const { t } = useI18n()

const timeRanges = ['7D', '30D', '3M', '6M', '1Y', 'All']
const selectedRange = ref('1Y')

const kpis = computed(() => [
  { label: t('analytics.totalRevenue'), value: '$2.86M', change: 18.4, spark: [40,48,45,60,55,72,68,80,75,90,85,100] },
  { label: t('analytics.avgSession'), value: '24m 18s', change: 5.2, spark: [20,22,21,25,23,28,26,30,28,32,30,35] },
  { label: t('analytics.churnRate'), value: '8.3%', change: -2.1, spark: [18,16,17,15,14,13,12,12,11,10,10,9] },
  { label: t('analytics.ltv'), value: '$486', change: 11.7, spark: [30,35,33,40,38,45,44,52,50,58,56,65] }
])

function sparklinePoints(data) {
  const max = Math.max(...data), min = Math.min(...data)
  const range = max - min || 1
  return data.map((v, i) => {
    const x = (i / (data.length - 1)) * 80
    const y = 28 - ((v - min) / range) * 26
    return `${x},${y}`
  }).join(' ')
}

const revenueDatasets = computed(() => [{
  label: 'Revenue ($)',
  data: analyticsData.revenueByMonth,
  borderColor: '#22c55e',
  backgroundColor: 'rgba(34,197,94,0.08)',
  borderWidth: 2.5,
  fill: true,
  tension: 0.4,
  pointRadius: 4,
  pointBackgroundColor: '#22c55e',
  pointHoverRadius: 7
}])

const registrationDatasets = computed(() => [{
  label: 'Registrations',
  data: analyticsData.registrationsByMonth,
  backgroundColor: 'rgba(59,130,246,0.7)',
  borderRadius: 6,
  borderSkipped: false
}])

const conversionDatasets = computed(() => [{
  label: 'Conversion %',
  data: analyticsData.conversionRate,
  borderColor: '#a855f7',
  backgroundColor: 'rgba(168,85,247,0.08)',
  borderWidth: 2,
  fill: true,
  tension: 0.4,
  pointRadius: 4,
  pointBackgroundColor: '#a855f7'
}])

const retentionDatasets = computed(() => [{
  label: 'Retention %',
  data: analyticsData.playerRetention,
  backgroundColor: 'rgba(234,179,8,0.7)',
  borderRadius: 6,
  borderSkipped: false
}])

const avgDepositDatasets = computed(() => [{
  label: 'Avg Deposit ($)',
  data: analyticsData.avgDeposit,
  borderColor: '#f97316',
  backgroundColor: 'rgba(249,115,22,0.08)',
  borderWidth: 2,
  fill: true,
  tension: 0.4,
  pointRadius: 4,
  pointBackgroundColor: '#f97316'
}])

const doughnutColors = ['#22c55e','#3b82f6','#a855f7','#eab308','#ef4444','#06b6d4','#f97316','#ec4899']

const countriesDatasets = computed(() => [{
  data: analyticsData.topCountries.map(c => c.revenue),
  backgroundColor: doughnutColors,
  borderColor: 'transparent',
  borderWidth: 2,
  hoverOffset: 8
}])

function growth(i) {
  const prev = analyticsData.revenueByMonth[i - 1]
  const cur = analyticsData.revenueByMonth[i]
  const pct = ((cur - prev) / prev * 100).toFixed(1)
  return (pct >= 0 ? '+' : '') + pct + '%'
}

function growthClass(i) {
  const prev = analyticsData.revenueByMonth[i - 1]
  const cur = analyticsData.revenueByMonth[i]
  return cur >= prev ? 'growth-up' : 'growth-down'
}
</script>

<style scoped>
.analytics-view { display: flex; flex-direction: column; gap: 20px; }

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.page-header h2 { font-size: 22px; font-weight: 800; color: var(--text-primary); }
.page-sub { font-size: 13px; color: var(--text-muted); margin-top: 2px; }

.time-range-selector { display: flex; gap: 4px; }

.range-btn {
  padding: 6px 14px;
  border-radius: var(--radius-sm);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-muted);
  cursor: pointer;
  transition: var(--transition);
}
.range-btn:hover { background: var(--bg-hover); color: var(--text-primary); }
.range-btn.active { background: var(--accent-dim); color: var(--accent); }

/* KPI Row */
.kpi-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.kpi-card {
  padding: 16px;
  transition: var(--transition-slow);
}

.kpi-card:hover { transform: translateY(-2px); }

.kpi-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 6px;
}

.kpi-label { font-size: 12px; color: var(--text-muted); font-weight: 600; }

.kpi-change {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 10px;
}
.positive { background: rgba(34,197,94,0.12); color: #22c55e; }
.negative { background: rgba(239,68,68,0.12); color: #ef4444; }

.kpi-value { font-size: 22px; font-weight: 800; color: var(--text-primary); margin-bottom: 8px; }
.kpi-sparkline { display: flex; }

/* Charts */
.charts-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.chart-card { padding: 20px; }

.chart-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16px;
}

.chart-header h3 { font-size: 15px; font-weight: 700; color: var(--text-primary); }
.chart-sub { font-size: 12px; color: var(--text-muted); margin-top: 2px; }

.chart-total { text-align: right; }
.ct-value { display: block; font-size: 16px; font-weight: 800; color: var(--text-primary); }
.ct-label { font-size: 11px; color: var(--text-muted); }

.chart-body { height: 220px; position: relative; }

/* Stats Table */
.stats-table-card { overflow: hidden; }

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
}

.section-header h3 { font-size: 15px; font-weight: 700; color: var(--text-primary); }

.export-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: var(--transition);
}
.export-btn:hover { border-color: var(--accent); color: var(--accent); }

.data-table { width: 100%; border-collapse: collapse; }

.data-table th {
  padding: 12px 16px;
  text-align: left;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: var(--text-muted);
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border);
}

.data-table td {
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  font-size: 13px;
  color: var(--text-primary);
}

.table-row { transition: var(--transition); }
.table-row:hover { background: var(--bg-hover); }
.table-row:last-child td { border-bottom: none; }

.month-cell { font-weight: 600; }
.amount-cell { font-weight: 700; color: var(--accent); }
.metric-val { font-weight: 600; }
.text-muted { color: var(--text-muted); }

.retention-bar {
  display: flex;
  align-items: center;
  gap: 8px;
}

.retention-bar > span { font-size: 12px; font-weight: 600; min-width: 36px; }

.rb-fill {
  height: 6px;
  background: var(--accent);
  border-radius: 3px;
  opacity: 0.7;
  flex: 1;
}

.growth-up { color: #22c55e; font-weight: 700; }
.growth-down { color: #ef4444; font-weight: 700; }

@media (max-width: 1200px) {
  .kpi-row { grid-template-columns: repeat(2, 1fr); }
  .charts-row { grid-template-columns: 1fr; }
}
</style>
