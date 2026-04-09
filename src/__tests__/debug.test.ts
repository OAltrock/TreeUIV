import { describe, it } from '@jest/globals'
import { mount } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import Authenticate from '@/components/Authenticate.vue'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/', component: { template: '<div />' } }],
})

describe('debug', () => {
  it('prints html', () => {
    const wrapper = mount(Authenticate, {
      props: { mode: 'login' },
      global: { plugins: [router] },
    })
    console.log('HTML:', wrapper.html())
    console.log('render:', !!(Authenticate as any).render)
  })
})
