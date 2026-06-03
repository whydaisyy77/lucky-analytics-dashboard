import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const initial = [
  { id: 1, title: 'New deposit received', text: '$2,400 from VIP player lucky_ivan88', type: 'deposit', read: false, time: '2m ago' },
  { id: 2, title: 'VIP player registered', text: 'maria_garcia99 achieved Gold status', type: 'vip', read: false, time: '7m ago' },
  { id: 3, title: 'Revenue target reached', text: 'Monthly revenue goal exceeded by 14%', type: 'success', read: false, time: '1h ago' },
  { id: 4, title: 'Campaign performance +', text: 'Summer Bonus campaign CTR +34%', type: 'campaign', read: true, time: '3h ago' },
  { id: 5, title: 'Fraud alert resolved', text: 'Account PLR-10042 cleared by security', type: 'alert', read: true, time: '5h ago' }
]

export const useNotificationsStore = defineStore('notifications', () => {
  const items = ref([...initial])
  let nextId = 10

  const unreadCount = computed(() => items.value.filter(n => !n.read).length)

  function markRead(id) {
    const n = items.value.find(n => n.id === id)
    if (n) n.read = true
  }

  function markAllRead() {
    items.value.forEach(n => n.read = true)
  }

  function addNotification(notif) {
    items.value.unshift({ id: ++nextId, read: false, time: 'just now', ...notif })
    if (items.value.length > 20) items.value.pop()
  }

  const templates = [
    { title: 'New deposit received', text: 'Large deposit processed successfully', type: 'deposit' },
    { title: 'VIP player activity', text: 'VIP player placed a high-value bet', type: 'vip' },
    { title: 'Registration spike', text: 'Unusual registration volume detected', type: 'alert' },
    { title: 'Campaign milestone', text: 'Summer Bonus reached 1,000 players', type: 'campaign' }
  ]

  function pushRandomNotification() {
    const t = templates[Math.floor(Math.random() * templates.length)]
    addNotification(t)
  }

  return { items, unreadCount, markRead, markAllRead, addNotification, pushRandomNotification }
})
