import { describe, it, expect } from '@jest/globals'
import { useForm } from '@/composables/useForm'

describe('useForm', () => {
  const setup = () =>
    useForm(
      { email: '', password: '' },
      (v: { email: string; password: string }) => {
        const errs: Record<string, string> = {}
        if (!v.email.includes('@')) errs.email = 'Invalid email'
        if (v.password.length < 8) errs.password = 'Too short'
        return errs
      },
    )

  it('starts invalid with empty fields', () => {
    const { isValid } = setup()
    expect(isValid.value).toBe(false)
  })

  it('is valid when all fields pass validation', () => {
    const { values, isValid } = setup()
    values.email = 'user@example.com'
    values.password = 'password123'
    expect(isValid.value).toBe(true)
  })

  it('reports correct error messages', () => {
    const { values, errors } = setup()
    values.email = 'notanemail'
    values.password = 'short'
    expect(errors.value.email).toBe('Invalid email')
    expect(errors.value.password).toBe('Too short')
  })

  it('touch marks a field as visited', () => {
    const { touched, touch } = setup()
    expect(touched.email).toBeUndefined()
    touch('email')
    expect(touched.email).toBe(true)
  })

  it('reset clears values and touched state', () => {
    const { values, touched, touch, reset } = setup()
    values.email = 'user@example.com'
    touch('email')
    reset()
    expect(values.email).toBe('')
    expect(touched.email).toBeUndefined()
  })
})
