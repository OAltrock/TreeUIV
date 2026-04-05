import { createRouter, createWebHistory } from 'vue-router'
import TreeView from '../components/TreeView.vue'
import Authenticate from '../components/Authenticate.vue'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    title?: string
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: { template: '<div />' },
    },
    {
      path: '/tree',
      name: 'TreeView',
      component: TreeView,
      meta: { requiresAuth: true, title: 'Tree UI' },
    },
    {
      path: '/login',
      name: 'Login',
      component: Authenticate,
      props: { mode: 'login' },
      meta: { title: 'Login' },
    },
    {
      path: '/register',
      name: 'Register',
      component: Authenticate,
      props: { mode: 'register' },
      meta: { title: 'Register' },
    },
  ],
})

router.beforeEach((to) => {
  const isAuthenticated = localStorage.getItem('token')
  if (to.meta.requiresAuth && !isAuthenticated) {
    return { name: 'Home', query: { redirect: to.fullPath } }
  }
})

router.afterEach((to) => {
  document.title = to.meta.title ?? 'Tree UI'
})

export default router
