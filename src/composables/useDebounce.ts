import { ref, watch, type Ref } from 'vue'

export function useDebounce<T>(source: Ref<T> | (() => T), delay = 300): Ref<T> {
  const debounced = ref(typeof source === 'function' ? source() : source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout>

  watch(
    typeof source === 'function' ? source : () => source.value,
    (newVal) => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        debounced.value = newVal
      }, delay)
    }
  )

  return debounced
}
