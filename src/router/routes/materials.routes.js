export const materialsRoutes = [
  {
    path: 'materials',
    name: 'Materials',
    component: () => import('../../pages/materials/MaterialsPage.vue'),
    meta: { title: 'Materiais e Estoque' },
  },
]
