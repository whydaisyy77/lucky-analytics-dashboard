<template>
  <RouterView />
  <ToastContainer />
  <CommandPalette v-if="showPalette" @close="showPalette = false" />
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { RouterView } from 'vue-router'
import ToastContainer from '@/components/common/ToastContainer.vue'
import CommandPalette from '@/components/common/CommandPalette.vue'

const showPalette = ref(false)

function handleKeydown(e) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault()
    showPalette.value = !showPalette.value
  }
  if (e.key === 'Escape') showPalette.value = false
}

onMounted(() => document.addEventListener('keydown', handleKeydown))
onUnmounted(() => document.removeEventListener('keydown', handleKeydown))
</script>
