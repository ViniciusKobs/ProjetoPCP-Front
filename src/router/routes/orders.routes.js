export const ordersRoutes = [
  {
    path: 'orders',
    name: 'Orders',
    component: () => import('../../pages/orders/OrdersPage.vue'),
    meta: { title: 'Pedidos' },
  },
]
