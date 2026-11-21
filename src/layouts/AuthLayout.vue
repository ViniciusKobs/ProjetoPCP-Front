<script setup>
import { RouterView } from 'vue-router'
import AppToast from '../components/AppToast.vue'
</script>

<template>
  <v-app>
    <RouterView />
    <AppToast />
  </v-app>
</template>
