import { createRouter, createWebHistory } from 'vue-router'
import AuthLayout from '@/layout/AuthLayout.vue'
import MainLayout from '@/layout/MainLayout.vue'
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: AuthLayout,
      children: [
        {
          path: 'login',
          name: 'login',
          component: () => import('../views/LoginView.vue'),
        },
      ],
    },

    {
      path: '/',
      component: MainLayout,
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('../views/DashboardView.vue'),
          meta: { requiresAuth: true },
        },

        {
          path: 'pacientes',
          name: 'pacientes',
          component: () => import('../views/PacientesView.vue'),
          meta: { requiresAuth: true },
        },

        {
          path: 'pacientes/novo',
          name: 'pacientes-novo',
          component: () => import('../views/PacienteFormView.vue'),
          meta: { requiresAuth: true },
        },

        {
          path: 'pacientes/:id',
          name: 'paciente-editar',
          component: () => import('../views/PacienteFormView.vue'),
          meta: { requiresAuth: true },
        },

        {
          path: 'pacientes/:id/historico',
          name: 'paciente-historico',
          component: () => import('../views/PacienteHistoricoView.vue'),
          meta: { requiresAuth: true },
        },

        {
          path: 'medicos',
          name: 'medicos',
          component: () => import('../views/MedicosView.vue'),
          meta: { requiresAuth: true },
        },

        {
          path: 'profissionais',
          name: 'profissionais',
          component: () => import('../views/ProfissionaisView.vue'),
          meta: { requiresAuth: true },
        },

        {
          path: 'profissionais/novo',
          name: 'profissionais-novo',
          component: () => import('../views/ProfissionaisFormView.vue'),
          meta: { requiresAuth: true },
        },

        {
          path: 'profissionais/:id',
          name: 'profissionais-editar',
          component: () => import('../views/ProfissionaisFormView.vue'),
          meta: { requiresAuth: true },
        },

        {
          path: 'consultas',
          name: 'consultas',
          component: () => import('../views/ConsultasView.vue'),
          meta: { requiresAuth: true },
        },

        {
          path: 'consultas/novo',
          name: 'consultas-novo',
          component: () => import('../views/ConsultaFormView.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'consultas/:id',
          name: 'consultas-editar',
          component: () => import('../views/ConsultaFormView.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'consultas/:id/atendimento',
          name: 'consultas-atendimento',
          component: () => import('../views/AtendimentoView.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'agenda',
          name: 'agenda',
          component: () => import('../views/AgendaView.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'relatorios',
          name: 'relatorios',
          component: () => import('../views/RelatoriosView.vue'),
          meta: { requiresAuth: true },
        },
      ],
    },
  ],
})
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  if (to.meta.requiresAuth && !token) {
    return next('/login')
  }
  if (to.name === 'login' && token) {
    return next('/dashboard')
  }

  if (to.meta.perfil && !to.meta.perfil.includes(user.perfil)) {
    return next('/dashboard')
  }

  next()
})

export default router
