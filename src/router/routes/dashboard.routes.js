export const dashboardRoutes = [
  {
    path: 'dashboard',
    name: 'Dashboard',
    component: () => import('../../pages/dashboard/DashboardPage.vue'),
    meta: { title: 'Dashboard' },
  },
]
