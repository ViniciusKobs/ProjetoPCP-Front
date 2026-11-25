export const productionOrdersRoutes = [
  {
    path: 'production-orders',
    name: 'ProductionOrders',
    component: () => import('../../pages/production-orders/ProductionOrdersPage.vue'),
    meta: { title: 'Ordens de Produção' },
  },
]
