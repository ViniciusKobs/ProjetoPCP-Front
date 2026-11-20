<script setup>
import { ref } from 'vue'

const email = ref('')
const password = ref('')
const showPassword = ref(false)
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
        <v-sheet color="primary" rounded="lg" class="pa-5 mb-6">
          <v-icon size="48" color="white">mdi-cog-outline</v-icon>
        </v-sheet>
        <h1 class="text-white text-h4 font-weight-bold mb-2">ProjetoPCP</h1>
        <p class="text-white text-body-1 opacity-50">
          Sistema de Planejamento e Controle da Produção
        </p>
      </v-col>

      <!-- Right panel - form -->
      <v-col
        cols="12"
        md="6"
        class="d-flex flex-column justify-center align-center bg-surface"
      >
        <v-sheet width="100%" max-width="420" class="pa-6 pa-sm-10">
          <!-- Mobile logo -->
          <div class="d-flex d-md-none justify-center mb-8">
            <v-icon size="48" color="primary" class="mr-2">mdi-cog-outline</v-icon>
            <span class="text-h5 font-weight-bold text-primary align-self-center">ProjetoPCP</span>
          </div>

          <h2 class="text-h5 font-weight-bold mb-1">Bem-vindo de volta</h2>
          <p class="text-medium-emphasis text-body-2 mb-8">Faça login para continuar</p>

          <v-form>
            <v-text-field
              v-model="email"
              label="E-mail"
              type="email"
              prepend-inner-icon="mdi-email-outline"
              variant="outlined"
              density="comfortable"
              autocomplete="email"
              class="mb-4"
            />

            <v-text-field
              v-model="password"
              label="Senha"
              :type="showPassword ? 'text' : 'password'"
              prepend-inner-icon="mdi-lock-outline"
              :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
              variant="outlined"
              density="comfortable"
              autocomplete="current-password"
              class="mb-2"
              @click:append-inner="showPassword = !showPassword"
            />

            <div class="d-flex justify-end mb-6">
              <v-btn
                variant="text"
                density="compact"
                size="small"
                color="primary"
                :to="{ name: 'ForgotPassword' }"
              >
                Esqueceu a senha?
              </v-btn>
            </div>

            <v-btn
              block
              size="large"
              color="primary"
              variant="elevated"
              type="submit"
            >
              Entrar
            </v-btn>
          </v-form>
        </v-sheet>
      </v-col>
    </v-row>
  </v-container>
</template>