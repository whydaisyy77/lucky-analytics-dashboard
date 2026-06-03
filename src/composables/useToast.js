import { useAppStore } from '@/stores/app'

export function useToast() {
  const app = useAppStore()
  return {
    success: (msg) => app.addToast(msg, 'success'),
    error: (msg) => app.addToast(msg, 'error'),
    info: (msg) => app.addToast(msg, 'info'),
    warning: (msg) => app.addToast(msg, 'warning')
  }
}
