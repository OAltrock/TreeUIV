import { reactive, computed } from 'vue'

export function useForm<T extends Record<string, unknown>>(
  initialValues: T,
  validate?: (values: T) => Record<string, string>,
) {
  const values = reactive({ ...initialValues }) as T
  const touched = reactive<Record<string, boolean>>({})

  const errors = computed(() => validate ? validate(values) : {} as Record<string, string>)
  const isValid = computed(() => Object.keys(errors.value).length === 0)

  function touch(field: string) {
    touched[field] = true
  }

  function reset() {
    Object.assign(values, initialValues)
    Object.keys(touched).forEach(k => delete touched[k])
  }

  return { values, errors, touched, isValid, touch, reset }
}
