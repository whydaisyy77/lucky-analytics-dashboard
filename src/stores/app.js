import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { dashboardStats } from '@/data/mockData'

export const useAppStore = defineStore('app', () => {
  const theme = ref(localStorage.getItem('la_theme') || 'dark')
  const sidebarOpen = ref(true)
  const language = ref('en')
  const liveMode = ref(true)

  const stats = ref({ ...dashboardStats })

  const toasts = ref([])
  let toastId = 0

  function setTheme(t) {
    theme.value = t
    localStorage.setItem('la_theme', t)
    document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : '')
  }

  function toggleTheme() {
    setTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  function toggleSidebar() {
    sidebarOpen.value = !sidebarOpen.value
  }

  function addToast(message, type = 'info', duration = 4000) {
    const id = ++toastId
    toasts.value.push({ id, message, type, visible: true })
    setTimeout(() => removeToast(id), duration)
  }

  function removeToast(id) {
    const idx = toasts.value.findIndex(t => t.id === id)
    if (idx !== -1) toasts.value.splice(idx, 1)
  }

  function updateStats() {
    stats.value.activePlayers += Math.floor(Math.random() * 20) - 8
    if (stats.value.activePlayers < 12000) stats.value.activePlayers = 12000
    stats.value.deposits += Math.floor(Math.random() * 2000)
    stats.value.revenue += Math.floor(Math.random() * 500)
    if (Math.random() > 0.8) stats.value.totalUsers += 1
  }

  // Apply initial theme
  if (theme.value !== 'dark') {
    document.documentElement.setAttribute('data-theme', 'light')
  }

  return {
    theme, sidebarOpen, language, liveMode, stats, toasts,
    setTheme, toggleTheme, toggleSidebar,
    addToast, removeToast, updateStats
  }
})
