import { ref, watch } from 'vue'

export function useCounter(target, duration = 1200) {
  const current = ref(0)
  let raf = null

  function animate(from, to, startTime) {
    const now = performance.now()
    const elapsed = now - startTime
    const progress = Math.min(elapsed / duration, 1)
    const ease = 1 - Math.pow(1 - progress, 3)
    current.value = Math.round(from + (to - from) * ease)
    if (progress < 1) raf = requestAnimationFrame(() => animate(from, to, startTime))
  }

  function start(to) {
    if (raf) cancelAnimationFrame(raf)
    const from = current.value
    raf = requestAnimationFrame(() => animate(from, to, performance.now()))
  }

  watch(target, (val) => start(val), { immediate: true })

  return current
}
