<script setup>
import { reactive } from 'vue'
import PageHeader from '../../components/layout/PageHeader.vue'
import { IMPORT_TYPES } from '../../constants/imports'
import { importsService } from '../../services/imports.service'

// ImportsPage — upload the JSON files of POST /import/*, one card per type, in
// the order they depend on each other. Each import is all or nothing: the
// backend validates the whole file before saving anything.

const LABEL_BY_KEY = Object.fromEntries(IMPORT_TYPES.map((type) => [type.key, type.label]))

/**
 * Per type: { file, loading, result }. `result` is null before an import,
 * { ok: true, count } after a successful one, { ok: false, message, errors } after a failed one.
 */
const state = reactive(
  Object.fromEntries(
    IMPORT_TYPES.map((type) => [type.key, { file: null, loading: false, result: null }]),
  ),
)

/** Validation errors (422) come per field; `loc` is [itemIndex, field, ...]. */
function formatError({ loc = [], msg }) {
  if (!loc.length) return msg
  const [index, ...path] = loc
  const where = typeof index === 'number' ? `Item ${index + 1}` : String(index)
  return path.length ? `${where} › ${path.join('.')}: ${msg}` : `${where}: ${msg}`
}

function onFileChange(type, file) {
  // v-file-input gives a File or an array, depending on the Vuetify version.
  state[type.key].file = (Array.isArray(file) ? file[0] : file) ?? null
  state[type.key].result = null
}

async function runImport(type) {
  const entry = state[type.key]
  if (!entry.file) return
  entry.loading = true
  entry.result = null
  try {
    const count = await importsService.importFile(type.path, entry.file)
    entry.result = { ok: true, count }
    entry.file = null
  } catch (err) {
    const body = err.response?.data
    entry.result = {
      ok: false,
      message: body?.info?.message ?? 'Não foi possível importar o arquivo.',
      errors: (body?.errors ?? []).map(formatError),
    }
  } finally {
    entry.loading = false
  }
}
</script>

<template>
  <div>
    <PageHeader
      title="Importação"
      description="Carregue os dados do sistema a partir de arquivos JSON, na ordem abaixo."
    />

    <v-alert type="info" variant="tonal" density="compact" rounded="lg" class="mb-3">
      Cada arquivo é importado por inteiro ou não é importado: se algum item tiver erro, nada é
      salvo. A importação só cria registros, então códigos que já existem são recusados.
    </v-alert>

    <v-alert type="warning" variant="tonal" density="compact" rounded="lg" class="mb-6">
      Arquivos com dependências devem ser importados na ordem correta: antes de cada um, importe os
      arquivos indicados em "Requer". Seguir a numeração abaixo garante essa ordem.
    </v-alert>

    <div class="d-flex flex-column ga-4">
      <v-card
        v-for="(type, index) in IMPORT_TYPES"
        :key="type.key"
        flat
        border
        rounded="lg"
        class="pa-4"
      >
        <div class="d-flex flex-wrap align-start ga-4">
          <v-avatar
            size="36"
            :color="state[type.key].result?.ok ? 'success' : 'primary'"
            variant="tonal"
            class="font-weight-bold"
          >
            <v-icon v-if="state[type.key].result?.ok">mdi-check</v-icon>
            <span v-else>{{ index + 1 }}</span>
          </v-avatar>

          <div class="flex-grow-1" style="min-width: 220px; flex-basis: 260px">
            <div class="d-flex flex-wrap align-center ga-2">
              <span class="text-subtitle-1 font-weight-bold">{{ type.label }}</span>
              <code class="text-caption text-medium-emphasis">{{ type.file }}</code>
            </div>
            <div class="text-body-2 text-medium-emphasis mt-1">{{ type.description }}</div>
            <div v-if="type.requires.length" class="d-flex flex-wrap align-center ga-1 mt-2">
              <span class="text-caption text-medium-emphasis">Requer:</span>
              <v-chip v-for="key in type.requires" :key="key" label size="x-small" variant="tonal">
                {{ LABEL_BY_KEY[key] }}
              </v-chip>
            </div>
          </div>

          <div
            class="d-flex align-center ga-2 flex-grow-1"
            style="min-width: 260px; max-width: 460px"
          >
            <v-file-input
              :model-value="state[type.key].file"
              accept=".json,application/json"
              label="Arquivo JSON"
              prepend-icon=""
              prepend-inner-icon="mdi-code-json"
              variant="outlined"
              density="compact"
              rounded="lg"
              hide-details
              clearable
              :disabled="state[type.key].loading"
              @update:model-value="onFileChange(type, $event)"
            />
            <v-btn
              color="primary"
              rounded="lg"
              prepend-icon="mdi-upload"
              :loading="state[type.key].loading"
              :disabled="!state[type.key].file"
              @click="runImport(type)"
            >
              Importar
            </v-btn>
          </div>
        </div>

        <template v-if="state[type.key].result">
          <v-alert
            v-if="state[type.key].result.ok"
            type="success"
            variant="tonal"
            density="compact"
            rounded="lg"
            class="mt-4"
          >
            {{ state[type.key].result.count }} registro(s) importado(s).
          </v-alert>
          <v-alert v-else type="error" variant="tonal" density="compact" rounded="lg" class="mt-4">
            <div class="font-weight-medium">{{ state[type.key].result.message }}</div>
            <ul v-if="state[type.key].result.errors.length" class="import-errors mt-2 text-body-2">
              <li v-for="(error, i) in state[type.key].result.errors" :key="i">{{ error }}</li>
            </ul>
          </v-alert>
        </template>
      </v-card>
    </div>
  </div>
</template>

<style scoped>
.import-errors {
  padding-inline-start: 1.25rem;
  max-height: 240px;
  overflow-y: auto;
}
</style>
