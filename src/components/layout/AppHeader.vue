<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth.store'
import { ROLE_LABELS } from '../../constants/navigation'

const router = useRouter()
const authStore = useAuthStore()

// TODO: drive this from the notifications API once it exists.
const hasUnreadNotifications = false

const initials = computed(() => {
  const parts = (authStore.name ?? '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  const first = parts[0][0]
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + last).toUpperCase()
})

const roleLabel = computed(() => ROLE_LABELS[authStore.role] ?? authStore.role)

function logout() {
  authStore.logout()
  router.push({ name: 'Login' })
}
</script>

<template>
  <v-app-bar flat height="72" color="surface" class="app-header">
    <v-app-bar-title class="text-body-2 text-medium-emphasis ml-4">
      Planejamento e controle da produção
    </v-app-bar-title>

    <template #append>
      <v-btn icon variant="text" aria-label="Notificações">
        <v-badge :model-value="hasUnreadNotifications" dot color="brand">
          <v-icon>mdi-bell-outline</v-icon>
        </v-badge>
      </v-btn>

      <v-divider vertical inset class="mx-3" />

      <v-menu location="bottom end">
        <template #activator="{ props }">
          <v-btn v-bind="props" variant="text" height="56" class="text-none px-2 mr-2">
            <v-avatar color="brand" variant="tonal" size="40" class="mr-3">
              <span class="text-body-2 font-weight-bold">{{ initials }}</span>
            </v-avatar>
            <div class="d-flex flex-column align-start">
              <span class="text-body-2 font-weight-bold">{{ authStore.name }}</span>
              <span class="text-caption text-medium-emphasis">{{ roleLabel }}</span>
            </div>
            <v-icon end size="small">mdi-chevron-down</v-icon>
          </v-btn>
        </template>

        <v-list density="compact" min-width="180">
          <v-list-item prepend-icon="mdi-logout" title="Sair" @click="logout" />
        </v-list>
      </v-menu>
    </template>
  </v-app-bar>
</template>

<style scoped>
.app-header {
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
</style>
