import { createRouter, createWebHistory } from 'vue-router'
import { authRoutes } from './routes/auth.routes'
import { dashboardRoutes } from './routes/dashboard.routes'
import { ordersRoutes } from './routes/orders.routes'
import { productsRoutes } from './routes/products.routes'
import { productionOrdersRoutes } from './routes/production-orders.routes'
import { materialsRoutes } from './routes/materials.routes'
import { importsRoutes } from './routes/imports.routes'
import { calendarRoutes } from './routes/calendar.routes'
import { authGuard } from '../middleware/auth.guard'

const routes = [
  {
    path: '/',
    redirect: '/dashboard',
  },
  ...authRoutes,
  {
    path: '/',
    component: () => import('../layouts/DefaultLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      ...dashboardRoutes,
      ...ordersRoutes,
      ...productsRoutes,
      ...productionOrdersRoutes,
      ...materialsRoutes,
      ...calendarRoutes,
      ...importsRoutes,
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../pages/NotFound.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0 }
  },
})

router.beforeEach(authGuard)

export default router
