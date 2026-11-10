<script setup>
import { RouterView } from 'vue-router'
// import AppSidebar from '../components/layout/AppSidebar.vue'
// import AppHeader from '../components/layout/AppHeader.vue'
// import AppNotifications from '../components/layout/AppNotifications.vue'
</script>

<template>
  <div class="app-layout">
    <!-- <AppSidebar /> -->
    <div class="app-main">
      <!-- <AppHeader /> -->
      <main class="app-content">
        <RouterView />
      </main>
    </div>
    <!-- <AppNotifications /> -->
  </div>
</template>
