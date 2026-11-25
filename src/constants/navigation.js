/**
 * Left sidebar navigation, grouped by section.
 * `to` must match a route path. Add an item here when its page's route is added.
 */
export const NAV_SECTIONS = [
  {
    title: 'Principal',
    items: [
      { title: 'Visão geral', icon: 'mdi-view-grid-outline', to: '/dashboard' },
      { title: 'Pedidos', icon: 'mdi-clipboard-text-outline', to: '/orders' },
      { title: 'Produtos', icon: 'mdi-package-variant-closed', to: '/products' },
      { title: 'Ordens de Produção', icon: 'mdi-factory', to: '/production-orders' },
      { title: 'Materiais e Estoque', icon: 'mdi-warehouse', to: '/materials' },
    ],
  },
]

/** Display labels for user roles; unknown roles are shown as-is. */
export const ROLE_LABELS = {
  admin: 'Administrador',
  production: 'Produção',
}
