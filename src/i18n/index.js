import { useAppStore } from '@/stores/app'
import translations from './translations'

export function useI18n() {
  const app = useAppStore()

  function t(key) {
    const lang = app.language
    const dict = translations[lang] || translations.en
    const keys = key.split('.')
    let val = dict
    for (const k of keys) {
      val = val?.[k]
      if (val === undefined) break
    }
    if (val === undefined) {
      const fallback = translations.en
      let fb = fallback
      for (const k of keys) { fb = fb?.[k] }
      return fb ?? key
    }
    return val
  }

  return { t }
}
