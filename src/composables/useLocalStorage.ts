import { ref, watch, type Ref } from 'vue'

const cache = new Map<string, Ref<unknown>>()

export function useLocalStorage<T>(key: string, defaultValue: T): Ref<T> {
  if (cache.has(key)) return cache.get(key) as Ref<T>

  const stored = localStorage.getItem(key)
  const value = ref<T>(stored !== null ? JSON.parse(stored) as T : defaultValue)

  watch(value, (newVal) => {
    if (newVal === null || newVal === undefined) {
      localStorage.removeItem(key)
    } else {
      localStorage.setItem(key, JSON.stringify(newVal))
    }
  }, { deep: true })

  cache.set(key, value as Ref<unknown>)
  return value as Ref<T>
}
