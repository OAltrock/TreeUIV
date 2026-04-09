import { describe, it, expect, beforeEach, jest } from '@jest/globals'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import Authenticate from '@/components/Authenticate.vue'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', component: { template: '<div />' } },
    { path: '/tree', component: { template: '<div />' } },
    { path: '/login', component: Authenticate, props: { mode: 'login' } },
    { path: '/register', component: Authenticate, props: { mode: 'register' } },
  ],
})

beforeEach(() => {
  localStorage.clear()
  jest.restoreAllMocks()
})

describe('Authenticate.vue (integration)', () => {
  it('renders login heading in login mode', () => {
    const wrapper = mount(Authenticate, {
      props: { mode: 'login' },
      global: { plugins: [router] },
    })
    expect(wrapper.find('h2').text()).toBe('Login')
  })

  it('renders register heading in register mode', () => {
    const wrapper = mount(Authenticate, {
      props: { mode: 'register' },
      global: { plugins: [router] },
    })
    expect(wrapper.find('h2').text()).toBe('Register')
  })

  it('submit button is disabled when form is invalid', () => {
    const wrapper = mount(Authenticate, {
      props: { mode: 'login' },
      global: { plugins: [router] },
    })
    const button = wrapper.find('button[type="submit"]')
    expect((button.element as HTMLButtonElement).disabled).toBe(true)
  })

  it('stores token and redirects on successful login', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ token: 'jwt-token-123' }), { status: 200 }),
    )

    const wrapper = mount(Authenticate, {
      props: { mode: 'login' },
      global: { plugins: [router] },
    })

    await wrapper.find('input[placeholder="Username"]').setValue('user@example.com')
    await wrapper.find('input[placeholder="Password"]').setValue('password123')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(localStorage.getItem('token')).toBe('jwt-token-123')
    expect(router.currentRoute.value.path).toBe('/tree')
  })

  it('shows error message on failed login', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('Invalid credentials', { status: 401 }),
    )

    const wrapper = mount(Authenticate, {
      props: { mode: 'login' },
      global: { plugins: [router] },
    })

    await wrapper.find('input[placeholder="Username"]').setValue('user@example.com')
    await wrapper.find('input[placeholder="Password"]').setValue('password123')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('.error').text()).toBe('Invalid credentials')
  })
})
