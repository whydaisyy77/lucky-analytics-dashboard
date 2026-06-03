<template>
  <Teleport to="body">
    <div class="palette-overlay" @click.self="$emit('close')">
      <div class="palette glass-card" ref="paletteEl">
        <div class="palette-search">
          <Search :size="18" class="search-icon" />
          <input
            v-model="query"
            ref="inputEl"
            placeholder="Search players, games, pages..."
            class="palette-input"
            @keydown.arrow-down.prevent="moveDown"
            @keydown.arrow-up.prevent="moveUp"
            @keydown.enter.prevent="selectCurrent"
          />
          <kbd class="esc-key">ESC</kbd>
        </div>

        <div class="palette-results" v-if="results.length > 0">
          <div
            v-for="(group, gi) in groupedResults"
            :key="gi"
            class="result-group"
          >
            <div class="group-label">{{ group.label }}</div>
            <button
              v-for="(item, idx) in group.items"
              :key="item.id"
              class="result-item"
              :class="{ active: item.globalIdx === activeIdx }"
              @click="selectItem(item)"
              @mouseenter="activeIdx = item.globalIdx"
            >
              <div class="result-icon" :class="`ri-${item.type}`">
                <component :is="item.icon" :size="14" />
              </div>
              <div class="result-content">
                <span class="result-title">{{ item.title }}</span>
                <span class="result-sub">{{ item.subtitle }}</span>
              </div>
              <kbd v-if="item.globalIdx === activeIdx">↵</kbd>
            </button>
          </div>
        </div>

        <div v-else-if="query.length > 0" class="palette-empty">
          <SearchX :size="32" />
          <p>No results for "{{ query }}"</p>
        </div>

        <div v-else class="palette-hints">
          <span v-for="h in hints" :key="h" class="hint-tag">{{ h }}</span>
        </div>

        <div class="palette-footer">
          <span><kbd>↑↓</kbd> Navigate</span>
          <span><kbd>↵</kbd> Open</span>
          <span><kbd>ESC</kbd> Close</span>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Search, SearchX, LayoutDashboard, Users, CreditCard, Gamepad2, BarChart3, Settings, User } from 'lucide-vue-next'
import { players } from '@/data/mockData'

const router = useRouter()
const query = ref('')
const activeIdx = ref(0)
const inputEl = ref(null)

const emit = defineEmits(['close'])

onMounted(() => inputEl.value?.focus())

const pages = [
  { id: 'p1', title: 'Dashboard', subtitle: 'Overview & metrics', type: 'page', icon: LayoutDashboard, route: '/dashboard' },
  { id: 'p2', title: 'Players', subtitle: 'Manage player accounts', type: 'page', icon: Users, route: '/players' },
  { id: 'p3', title: 'Deposits', subtitle: 'Deposit transactions', type: 'page', icon: CreditCard, route: '/deposits' },
  { id: 'p4', title: 'Games', subtitle: 'Game performance', type: 'page', icon: Gamepad2, route: '/games' },
  { id: 'p5', title: 'Analytics', subtitle: 'Charts & insights', type: 'page', icon: BarChart3, route: '/analytics' },
  { id: 'p6', title: 'Settings', subtitle: 'App configuration', type: 'page', icon: Settings, route: '/settings' }
]

const hints = ['Try: "dashboard"', '"players"', '"ukraine"', '"analytics"', '"VIP"']

const results = computed(() => {
  if (!query.value.trim()) return []
  const q = query.value.toLowerCase()
  const res = []

  pages.forEach(p => {
    if (p.title.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q))
      res.push({ ...p, category: 'Pages' })
  })

  players.filter(p =>
    p.username.toLowerCase().includes(q) ||
    p.name.toLowerCase().includes(q) ||
    p.country.toLowerCase().includes(q)
  ).slice(0, 5).forEach(p => {
    res.push({
      id: p.id, title: p.username, subtitle: `${p.name} · ${p.country}`,
      type: 'player', icon: User, route: '/players', category: 'Players'
    })
  })

  return res.map((item, i) => ({ ...item, globalIdx: i }))
})

const groupedResults = computed(() => {
  const groups = {}
  results.value.forEach(item => {
    if (!groups[item.category]) groups[item.category] = { label: item.category, items: [] }
    groups[item.category].items.push(item)
  })
  return Object.values(groups)
})

function moveDown() { activeIdx.value = Math.min(activeIdx.value + 1, results.value.length - 1) }
function moveUp() { activeIdx.value = Math.max(activeIdx.value - 1, 0) }

function selectCurrent() {
  const item = results.value[activeIdx.value]
  if (item) selectItem(item)
}

function selectItem(item) {
  router.push(item.route)
  emit('close')
}

watch(query, () => { activeIdx.value = 0 })
</script>

<style scoped>
.palette-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  z-index: 9000;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 100px;
}

.palette {
  width: 560px;
  max-height: 520px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.6);
  animation: scaleIn 0.15s ease;
}

.palette-search {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
}

.search-icon { color: var(--text-muted); flex-shrink: 0; }

.palette-input {
  flex: 1;
  background: none;
  border: none;
  font-size: 16px;
  color: var(--text-primary);
  font-family: inherit;
}

.palette-input::placeholder { color: var(--text-muted); }

.esc-key {
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 2px 6px;
  font-size: 11px;
  color: var(--text-muted);
  flex-shrink: 0;
}

.palette-results {
  overflow-y: auto;
  flex: 1;
  padding: 8px;
}

.result-group { margin-bottom: 4px; }

.group-label {
  padding: 6px 12px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--text-muted);
}

.result-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  width: 100%;
  text-align: left;
  cursor: pointer;
  transition: var(--transition);
  color: var(--text-primary);
}

.result-item:hover,
.result-item.active {
  background: var(--accent-dim);
}

.result-icon {
  width: 30px;
  height: 30px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ri-page { background: rgba(59, 130, 246, 0.15); color: #3b82f6; }
.ri-player { background: rgba(168, 85, 247, 0.15); color: #a855f7; }

.result-content { flex: 1; min-width: 0; }
.result-title { font-size: 14px; font-weight: 600; display: block; }
.result-sub { font-size: 12px; color: var(--text-muted); display: block; }

.result-item kbd {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 1px 5px;
  font-size: 11px;
  color: var(--text-muted);
}

.palette-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 40px;
  color: var(--text-muted);
  font-size: 14px;
}

.palette-hints {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 16px 20px;
}

.hint-tag {
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: 4px 12px;
  font-size: 12px;
  color: var(--text-muted);
  cursor: pointer;
  transition: var(--transition);
}
.hint-tag:hover { border-color: var(--accent); color: var(--accent); }

.palette-footer {
  display: flex;
  gap: 16px;
  padding: 10px 20px;
  border-top: 1px solid var(--border);
  font-size: 12px;
  color: var(--text-muted);
}

.palette-footer kbd {
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 1px 5px;
  font-size: 11px;
  margin-right: 4px;
}
</style>
