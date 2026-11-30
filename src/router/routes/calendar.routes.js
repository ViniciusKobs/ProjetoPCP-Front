export const calendarRoutes = [
  {
    path: 'calendar',
    name: 'Calendar',
    component: () => import('../../pages/calendar/CalendarPage.vue'),
    meta: { title: 'Calendário' },
  },
]
