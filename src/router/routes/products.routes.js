export const productsRoutes = [
  {
    path: 'products',
    name: 'Products',
    component: () => import('../../pages/products/ProductsPage.vue'),
    meta: { title: 'Produtos' },
  },
]
