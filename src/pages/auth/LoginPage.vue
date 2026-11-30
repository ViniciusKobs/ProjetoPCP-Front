<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AuthPanel from '../../components/layout/AuthPanel.vue'
import { authService } from '../../services/auth.service'
import { useAuthStore } from '../../stores/auth.store'
import { useToastStore } from '../../stores/toast.store'
import { validators } from '../../utils/validators'
import { afterAuthPath } from '../../utils/redirect'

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

async function onSubmit(event) {
  const { valid } = await event
  if (!valid || loading.value) return

  loading.value = true
  try {
    const user = await authService.login({ email: email.value, password: password.value })
    authStore.setSession(user)
    // The success toast is shown automatically from the response's `info` by the API interceptor.

    await router.replace(afterAuthPath(route.query.redirect))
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
  <AuthPanel title="Bem-vindo de volta" subtitle="Faça login para continuar">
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

      <v-btn block size="large" color="primary" variant="elevated" type="submit" :loading="loading">
        Entrar
      </v-btn>

      <v-btn
        block
        size="large"
        color="primary"
        variant="outlined"
        class="mt-3"
        :to="{ name: 'Register', query: route.query }"
      >
        Criar conta
      </v-btn>
    </v-form>
  </AuthPanel>
</template>
