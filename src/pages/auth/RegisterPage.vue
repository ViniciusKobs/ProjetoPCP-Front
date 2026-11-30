<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AuthPanel from '../../components/layout/AuthPanel.vue'
import { authService } from '../../services/auth.service'
import { useAuthStore } from '../../stores/auth.store'
import { PASSWORD_MIN_LENGTH, validators } from '../../utils/validators'
import { afterAuthPath } from '../../utils/redirect'

// RegisterPage — creates a user with POST /auth/signin (e-mail + password).
// The backend answers with a token, so the user is logged in right away.
// The password is checked with the backend's own rules (validators.password).

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const passwordConfirmation = ref('')
const showPassword = ref(false)
const loading = ref(false)

// Vuetify rules expect `true` when valid; our validators return null.
const toRule = (validator) => (value) => validator(value) ?? true
const emailRules = [toRule(validators.required), toRule(validators.email)]
const passwordRules = [toRule(validators.required), toRule(validators.password)]
const passwordHint = `Mínimo de ${PASSWORD_MIN_LENGTH} caracteres, com letra maiúscula, letra minúscula, número e caractere especial`
const confirmationRules = [
  toRule(validators.required),
  (value) => value === password.value || 'As senhas não coincidem',
]

async function onSubmit(event) {
  const { valid } = await event
  if (!valid || loading.value) return

  loading.value = true
  try {
    const user = await authService.register({ email: email.value, password: password.value })
    authStore.setSession(user)
    // The success toast is shown automatically from the response's `info` by the API interceptor.

    await router.replace(afterAuthPath(route.query.redirect))
  } catch {
    // The error toast is already shown by the API interceptor.
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthPanel title="Criar conta" subtitle="Cadastre-se para acessar o sistema">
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
        :hint="passwordHint"
        prepend-inner-icon="mdi-lock-outline"
        :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
        variant="outlined"
        density="comfortable"
        autocomplete="new-password"
        class="mb-4"
        @click:append-inner="showPassword = !showPassword"
      />

      <v-text-field
        v-model="passwordConfirmation"
        label="Confirmar senha"
        :type="showPassword ? 'text' : 'password'"
        :rules="confirmationRules"
        prepend-inner-icon="mdi-lock-check-outline"
        variant="outlined"
        density="comfortable"
        autocomplete="new-password"
        class="mb-6"
      />

      <v-btn block size="large" color="primary" variant="elevated" type="submit" :loading="loading">
        Criar conta
      </v-btn>

      <div class="d-flex justify-center align-center mt-6 text-body-2">
        <span class="text-medium-emphasis">Já tem uma conta?</span>
        <v-btn
          variant="text"
          density="compact"
          size="small"
          color="primary"
          class="ml-1"
          :to="{ name: 'Login', query: route.query }"
        >
          Entrar
        </v-btn>
      </div>
    </v-form>
  </AuthPanel>
</template>
