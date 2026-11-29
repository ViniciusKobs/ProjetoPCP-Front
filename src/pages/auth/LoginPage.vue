<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { authService } from '../../services/auth.service'
import { useAuthStore } from '../../stores/auth.store'
import { useToastStore } from '../../stores/toast.store'
import { validators } from '../../utils/validators'
import { DEFAULT_ROUTE_AFTER_LOGIN } from '../../constants'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)

// Vuetify rules expect `true` when valid; our validators return null.
const toRule = (validator) => (value) => validator(value) ?? true
const emailRules = [toRule(validators.required), toRule(validators.email)]
const passwordRules = [toRule(validators.required)]

/** Only same-app paths (e.g. "/user") are accepted, to avoid open redirects. */
function getRedirectPath() {
  const redirect = route.query.redirect
  const isInternalPath =
    typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
  return isInternalPath ? redirect : DEFAULT_ROUTE_AFTER_LOGIN
}

async function onSubmit(event) {
  const { valid } = await event
  if (!valid || loading.value) return

  loading.value = true
  try {
    const user = await authService.login({ email: email.value, password: password.value })
    authStore.setSession(user)
    // The success toast is shown automatically from the response's `info` by the API interceptor.

    await router.replace(getRedirectPath())
  } catch {
    // The error toast is already shown by the API interceptor.
  } finally {
    loading.value = false
  }
}

// TODO: navigate to { name: 'ForgotPassword' } once the backend has password recovery.
function onForgotPassword() {
  useToastStore().warning('Recuperação de senha em desenvolvimento.')
}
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
      <v-col
        cols="12"
        md="6"
        class="d-flex flex-column justify-center align-center bg-surface"
      >
        <v-sheet width="100%" max-width="420" class="pa-6 pa-sm-10">
          <!-- Mobile logo -->
          <div class="d-flex d-md-none justify-center mb-8">
            <v-sheet color="brand" rounded="lg" class="pa-2 mr-3">
              <v-icon size="32" color="white">mdi-layers-triple-outline</v-icon>
            </v-sheet>
            <span class="text-h5 font-weight-bold text-brand align-self-center">PCPex</span>
          </div>

          <h2 class="text-h5 font-weight-bold mb-1">Bem-vindo de volta</h2>
          <p class="text-medium-emphasis text-body-2 mb-8">Faça login para continuar</p>

          <v-form validate-on="submit lazy" @submit.prevent="onSubmit">
            <v-text-field
              v-model="email"
              label="E-mail"
              type="email"
              :rules="emailRules"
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
              :rules="passwordRules"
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
                @click="onForgotPassword"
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
              :loading="loading"
            >
              Entrar
            </v-btn>
          </v-form>
        </v-sheet>
      </v-col>
    </v-row>
  </v-container>
</template>