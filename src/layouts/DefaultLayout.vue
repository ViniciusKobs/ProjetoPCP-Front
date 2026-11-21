<script setup>
import { RouterView } from 'vue-router'
// import AppSidebar from '../components/layout/AppSidebar.vue'
// import AppHeader from '../components/layout/AppHeader.vue'
import AppToast from '../components/AppToast.vue'
</script>

<template>
  <v-app class="app-layout">
    <!-- <AppSidebar /> -->
    <div class="app-main">
      <!-- <AppHeader /> -->
      <main class="app-content">
        <RouterView />
      </main>
    </div>
    <AppToast />
  </v-app>
</template>
