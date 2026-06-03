import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(JSON.parse(localStorage.getItem('la_user') || 'null'))

  const isLoggedIn = computed(() => !!user.value)

  function login(email, password) {
    if (email && password) {
      user.value = {
        id: 'USR-001',
        name: 'Alex Morgan',
        email,
        role: 'Super Admin',
        avatar: null,
        joinedAt: '2024-01-15'
      }
      localStorage.setItem('la_user', JSON.stringify(user.value))
      return true
    }
    return false
  }

  function logout() {
    user.value = null
    localStorage.removeItem('la_user')
  }

  function updateUser(data) {
    user.value = { ...user.value, ...data }
    localStorage.setItem('la_user', JSON.stringify(user.value))
  }

  return { user, isLoggedIn, login, logout, updateUser }
})
