<script setup>
import { NAV_SECTIONS } from '../../constants/navigation'

// Name of the client company using this deployment (set per client in .env).
const clientName = import.meta.env.VITE_CLIENT_NAME
</script>

<template>
  <v-navigation-drawer permanent color="secondary" width="260" class="app-sidebar">
    <div class="d-flex flex-column align-center pt-6 pb-4">
      <v-sheet color="brand" rounded="lg" class="pa-2 mb-3">
        <v-icon size="40" color="white">mdi-layers-triple-outline</v-icon>
      </v-sheet>
      <div class="text-h6 font-weight-bold">PCPex</div>
      <div v-if="clientName" class="text-caption opacity-70">{{ clientName }}</div>
    </div>

    <v-list v-for="section in NAV_SECTIONS" :key="section.title" nav class="px-3">
      <v-list-subheader class="app-sidebar__section text-uppercase">
        {{ section.title }}
      </v-list-subheader>
      <v-list-item
        v-for="item in section.items"
        :key="item.to"
        :to="item.to"
        :prepend-icon="item.icon"
        :title="item.title"
        rounded="lg"
        class="app-sidebar__item mb-2"
      />
    </v-list>
  </v-navigation-drawer>
</template>

<style scoped>
.app-sidebar__section {
  font-size: 0.7rem;
  letter-spacing: 0.06em;
  opacity: 0.8;
  padding-inline-start: 4px !important;
}

.app-sidebar__item {
  min-height: 48px;
  font-weight: 600;
}

.app-sidebar__item :deep(.v-list-item-title) {
  font-size: 0.875rem;
  font-weight: 600;
}

.app-sidebar__item.v-list-item--active {
  background-color: rgb(var(--v-theme-brand));
  color: rgb(var(--v-theme-on-brand));
}

/* Drop Vuetify's translucent active overlay; the solid background replaces it. */
.app-sidebar__item.v-list-item--active :deep(.v-list-item__overlay) {
  opacity: 0;
}
</style>
