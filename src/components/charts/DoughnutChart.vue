<template>
  <canvas ref="canvas"></canvas>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const props = defineProps({
  labels: Array,
  datasets: Array,
  options: { type: Object, default: () => ({}) }
})

const canvas = ref(null)
let chart = null

const defaultOptions = {
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 1000, easing: 'easeInOutQuart' },
  plugins: {
    legend: {
      position: 'right',
      labels: {
        color: '#94a3b8',
        font: { size: 12 },
        padding: 16,
        usePointStyle: true,
        pointStyleWidth: 8
      }
    },
    tooltip: {
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: 'rgba(255,255,255,0.08)',
      borderWidth: 1,
      titleColor: '#f1f5f9',
      bodyColor: '#94a3b8',
      padding: 12,
      cornerRadius: 8
    }
  },
  cutout: '65%'
}

function mergeDeep(target, source) {
  const result = { ...target }
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key]) && target[key]) {
      result[key] = mergeDeep(target[key], source[key])
    } else {
      result[key] = source[key]
    }
  }
  return result
}

function create() {
  if (chart) { chart.destroy(); chart = null }
  if (!canvas.value) return
  chart = new Chart(canvas.value, {
    type: 'doughnut',
    data: { labels: props.labels, datasets: props.datasets },
    options: mergeDeep(defaultOptions, props.options)
  })
}

onMounted(create)
onBeforeUnmount(() => chart?.destroy())
watch([() => props.labels, () => props.datasets], () => create(), { deep: true })
</script>
