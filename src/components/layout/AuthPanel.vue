<script setup>
// Two-column layout of the auth pages (login, register): branding on the left
// (hidden on small screens, where a small logo shows above the form) and the
// title, subtitle and form (default slot) on the right.
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
})
</script>

<template>
  <v-container fluid class="fill-height pa-0">
    <v-row no-gutters class="fill-height">
      <!-- Left panel - branding -->
      <v-col
        cols="12"
        md="6"
        class="d-none d-md-flex flex-column justify-center align-center bg-secondary"
      >
        <v-sheet color="brand" rounded="xl" class="pa-6 mb-3">
          <v-icon size="80" color="white">mdi-layers-triple-outline</v-icon>
        </v-sheet>
        <h1 class="text-white text-h3 font-weight-bold mb-2">PCPex</h1>
        <p class="text-white text-body-1 opacity-50">
          Sistema de Planejamento e Controle da Produção
        </p>
      </v-col>

      <!-- Right panel - form -->
      <v-col cols="12" md="6" class="d-flex flex-column justify-center align-center bg-surface">
        <v-sheet width="100%" max-width="420" class="pa-6 pa-sm-10">
          <!-- Mobile logo -->
          <div class="d-flex d-md-none justify-center mb-8">
            <v-sheet color="brand" rounded="lg" class="pa-2 mr-3">
              <v-icon size="32" color="white">mdi-layers-triple-outline</v-icon>
            </v-sheet>
            <span class="text-h5 font-weight-bold text-brand align-self-center">PCPex</span>
          </div>

          <h2 class="text-h5 font-weight-bold mb-1">{{ title }}</h2>
          <p v-if="subtitle" class="text-medium-emphasis text-body-2 mb-8">{{ subtitle }}</p>

          <slot />
        </v-sheet>
      </v-col>
    </v-row>
  </v-container>
</template>
