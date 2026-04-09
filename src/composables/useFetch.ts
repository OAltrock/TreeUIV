import { ref, watchEffect, toValue, type MaybeRefOrGetter } from 'vue'

interface FetchOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
}

export function useFetch<T = unknown>(
  url: MaybeRefOrGetter<string>,
  options: MaybeRefOrGetter<FetchOptions> = {},
  { lazy = false } = {},
) {
  const data = ref<T | null>(null)
  const error = ref<Error | null>(null)
  const loading = ref(false)

  async function execute() {
    data.value = null
    error.value = null
    loading.value = true

    try {
      const { body, headers: optHeaders, ...rest } = toValue(options)
      const token = localStorage.getItem('token')

      const headers: Record<string, string> = {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(optHeaders as Record<string, string>),
      }

      const res = await fetch(toValue(url), {
        ...rest,
        headers,
        ...(body !== undefined && { body: JSON.stringify(body) }),
      })
      const text = await res.text()
      if (!res.ok) throw new Error(text || `HTTP ${res.status}`)
      data.value = text ? JSON.parse(text) as T : null
    } catch (err) {
      error.value = err instanceof Error ? err : new Error(String(err))
    } finally {
      loading.value = false
    }
  }

  if (!lazy) watchEffect(execute)

  return { data, error, loading, execute }
}
