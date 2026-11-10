export const authRoutes = [
  {
    path: '/auth',
    component: () => import('../../layouts/AuthLayout.vue'),
    children: [
      {
        path: 'login',
        name: 'Login',
        component: () => import('../../pages/auth/LoginPage.vue'),
        meta: { guestOnly: true },
      },
      {
        path: 'forgot-password',
        name: 'ForgotPassword',
        component: () => import('../../pages/auth/ForgotPasswordPage.vue'),
        meta: { guestOnly: true },
      },
      {
        path: 'reset-password',
        name: 'ResetPassword',
        component: () => import('../../pages/auth/ResetPasswordPage.vue'),
        meta: { guestOnly: true },
      },
    ],
  },
]
