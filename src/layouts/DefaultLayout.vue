<script setup>
import { RouterView } from 'vue-router'
import AppSidebar from '../components/layout/AppSidebar.vue'
import AppHeader from '../components/layout/AppHeader.vue'
import AppToast from '../components/AppToast.vue'
</script>

<!--
  Shell for every page after login: sidebar + top bar, with the current
  route's page component rendered as the content. To add a page, add a child
  route under the DefaultLayout route in src/router/index.js.
-->
<template>
  <v-app>
    <AppSidebar />
    <AppHeader />
    <v-main class="bg-background">
      <div class="pa-6 pt-4 fill-height">
        <RouterView />
      </div>
    </v-main>
    <AppToast />
  </v-app>
</template>
