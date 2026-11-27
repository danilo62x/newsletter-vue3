import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // A newsletter pública
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/public/HomeView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/edicoes',
      name: 'archive',
      component: () => import('@/views/public/ArchiveView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/edicao/:slug',
      name: 'issue',
      component: () => import('@/views/public/IssueView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/assinar',
      name: 'subscribe',
      component: () => import('@/views/public/SubscribeView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/sobre',
      name: 'about',
      component: () => import('@/views/public/AboutView.vue'),
      meta: { layout: 'public' },
    },

    // Autenticação (layout em branco)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/public/LoginView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/public/RegisterView.vue'),
      meta: { layout: 'blank' },
    },

    // Área logada (guardada, layout com sidebar)
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/campanhas',
      name: 'campaigns',
      component: () => import('@/views/app/CampaignsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/campanhas/:id',
      name: 'campaign-editor',
      component: () => import('@/views/app/CampaignEditorView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/assinantes',
      name: 'subscribers',
      component: () => import('@/views/app/SubscribersView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/segmentos',
      name: 'segments',
      component: () => import('@/views/app/SegmentsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/automacoes',
      name: 'automations',
      component: () => import('@/views/app/AutomationsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/relatorios',
      name: 'reports',
      component: () => import('@/views/app/ReportsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'settings',
      component: () => import('@/views/app/SettingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    // 404 (layout em branco)
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundView.vue'),
      meta: { layout: 'blank' },
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.path } })
  } else {
    next()
  }
})

export default router
