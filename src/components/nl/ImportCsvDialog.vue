<template>
  <ModalBase
    :open="open"
    :title="t('import.title')"
    :subtitle="t('import.subtitle')"
    size="lg"
    @close="handleClose"
  >
    <div v-if="done" class="py-4 text-center">
      <span
        class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-success-50 text-success-600 dark:bg-success-500/15"
      >
        <IconBase name="check-circle" :size="28" />
      </span>
      <h3 class="mt-4 text-lg font-semibold text-heading">{{ t('import.doneTitle') }}</h3>
      <p class="mt-1 text-sm text-muted">
        {{
          t('import.doneDesc', {
            imported: done.imported,
            duplicated: done.duplicated,
            invalid: done.invalid,
          })
        }}
      </p>
    </div>

    <div v-else-if="!parsed">
      <label
        for="csv-file"
        class="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-themed px-6 py-10 text-center transition hover:border-brand-300 hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
      >
        <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase name="upload" :size="26" />
        </span>
        <span class="mt-4 text-sm font-medium text-heading">{{ t('import.pick') }}</span>
        <span class="mt-1 text-xs text-muted">{{ t('import.pickHint') }}</span>
      </label>
      <input
        id="csv-file"
        ref="inputRef"
        type="file"
        accept=".csv,text/csv"
        class="sr-only"
        @change="onFileChange"
      />
      <div class="mt-4 rounded-lg border border-themed bg-gray-50/60 p-3 text-xs text-muted dark:bg-gray-900/40">
        <p class="font-medium text-body">{{ t('import.exampleTitle') }}</p>
        <pre class="mt-1 overflow-x-auto font-mono">{{ EXAMPLE }}</pre>
      </div>
    </div>

    <div v-else class="space-y-5">
      <div class="flex items-center gap-2 rounded-lg border border-themed px-3 py-2">
        <IconBase name="file-text" :size="16" class-name="text-muted" />
        <span class="min-w-0 flex-1 truncate text-sm text-body">{{ parsed.fileName }}</span>
        <span class="shrink-0 text-xs text-muted">{{ t('import.rows', { count: parsed.rows.length }) }}</span>
        <button type="button" class="shrink-0 text-xs font-medium text-brand-500 hover:text-brand-600" @click="reset">
          {{ t('import.changeFile') }}
        </button>
      </div>

      <div class="grid gap-3 sm:grid-cols-3">
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium text-heading">
            {{ t('import.mapEmail') }} <span class="text-error-500">*</span>
          </span>
          <select v-model="emailCol" :class="selectClass">
            <option :value="NONE">{{ t('import.ignore') }}</option>
            <option v-for="(h, i) in parsed.headers" :key="`e-${h}-${i}`" :value="String(i)">
              {{ h || t('import.column', { number: i + 1 }) }}
            </option>
          </select>
        </label>
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('import.mapName') }}</span>
          <select v-model="nameCol" :class="selectClass">
            <option :value="NONE">{{ t('import.ignore') }}</option>
            <option v-for="(h, i) in parsed.headers" :key="`n-${h}-${i}`" :value="String(i)">
              {{ h || t('import.column', { number: i + 1 }) }}
            </option>
          </select>
        </label>
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('import.mapTags') }}</span>
          <select v-model="tagsCol" :class="selectClass">
            <option :value="NONE">{{ t('import.ignore') }}</option>
            <option v-for="(h, i) in parsed.headers" :key="`t-${h}-${i}`" :value="String(i)">
              {{ h || t('import.column', { number: i + 1 }) }}
            </option>
          </select>
        </label>
      </div>

      <p
        v-if="emailCol === NONE"
        class="rounded-lg bg-warning-50 px-4 py-3 text-sm text-warning-700 dark:bg-warning-500/15 dark:text-warning-500"
      >
        {{ t('import.needEmail') }}
      </p>
      <template v-else>
        <div class="grid gap-3 sm:grid-cols-3">
          <div
            class="rounded-xl border border-success-200 bg-success-50/60 p-3 dark:border-success-500/30 dark:bg-success-500/10"
          >
            <p class="text-xs text-muted">{{ t('import.willImport') }}</p>
            <p class="mt-1 text-xl font-bold text-success-700 dark:text-success-500">{{ preview.valid }}</p>
          </div>
          <div class="rounded-xl border border-themed p-3">
            <p class="text-xs text-muted">{{ t('import.duplicated') }}</p>
            <p class="mt-1 text-xl font-bold text-heading">{{ preview.duplicated }}</p>
          </div>
          <div class="rounded-xl border border-themed p-3">
            <p class="text-xs text-muted">{{ t('import.invalid') }}</p>
            <p class="mt-1 text-xl font-bold text-heading">{{ preview.invalid }}</p>
          </div>
        </div>

        <div class="overflow-x-auto rounded-xl border border-themed">
          <table class="w-full min-w-[420px] text-left text-sm">
            <thead>
              <tr class="border-b border-themed">
                <th class="px-4 py-2.5 font-medium text-muted">{{ t('subscribers.name') }}</th>
                <th class="px-4 py-2.5 font-medium text-muted">{{ t('subscribers.email') }}</th>
                <th class="px-4 py-2.5 font-medium text-muted">{{ t('subscribers.tags') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, i) in mapped.slice(0, 5)" :key="i" class="border-b border-themed last:border-0">
                <td class="px-4 py-2.5 text-body">{{ row.name || '—' }}</td>
                <td class="px-4 py-2.5">
                  <span :class="EMAIL_RE.test(row.email) ? 'text-body' : 'text-error-500'">
                    {{ row.email || '—' }}
                  </span>
                </td>
                <td class="px-4 py-2.5 text-muted">{{ row.tags.join(', ') || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-if="mapped.length > 5" class="text-xs text-muted">
          {{ t('import.andMore', { count: mapped.length - 5 }) }}
        </p>
      </template>
    </div>

    <template #footer>
      <button
        v-if="done"
        type="button"
        class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="handleClose"
      >
        {{ t('common.close') }}
      </button>
      <template v-else>
        <button
          type="button"
          class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="handleClose"
        >
          {{ t('common.cancel') }}
        </button>
        <button
          type="button"
          :disabled="preview.valid === 0"
          class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
          @click="confirm"
        >
          {{ t('import.confirm', { count: preview.valid }) }}
        </button>
      </template>
    </template>
  </ModalBase>
</template>

<script setup lang="ts">
/**
 * Importação de CSV de verdade: o arquivo é lido com `FileReader`, as colunas
 * são mapeadas à mão e o resumo mostra o que entraria antes de confirmar.
 */
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'
import { EMAIL_RE, useNewsletterStore, type ImportRow, type ImportSummary } from '@/stores/newsletter'
import { useUiStore } from '@/stores/ui'

defineProps<{ open: boolean }>()

const emit = defineEmits<{ close: [] }>()

/** Divide uma linha de CSV respeitando aspas duplas. */
function splitLine(line: string, delimiter: string): string[] {
  const out: string[] = []
  let current = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        quoted = !quoted
      }
    } else if (ch === delimiter && !quoted) {
      out.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  out.push(current.trim())
  return out
}

interface Parsed {
  headers: string[]
  rows: string[][]
  fileName: string
}

/** Lê o CSV no navegador e devolve cabeçalho + linhas. */
function parseCsv(text: string, fileName: string): Parsed {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
  if (lines.length === 0) return { headers: [], rows: [], fileName }
  const delimiter = (lines[0].match(/;/g) ?? []).length > (lines[0].match(/,/g) ?? []).length ? ';' : ','
  const headers = splitLine(lines[0], delimiter)
  const rows = lines.slice(1).map((l) => splitLine(l, delimiter))
  return { headers, rows, fileName }
}

const NONE = '-1'
const EXAMPLE = 'nome,email,tags\nAna Lima,ana@exemplo.com,produto|sp'

const { t } = useI18n()
const store = useNewsletterStore()
const ui = useUiStore()

const inputRef = ref<HTMLInputElement | null>(null)
const parsed = ref<Parsed | null>(null)
const nameCol = ref(NONE)
const emailCol = ref(NONE)
const tagsCol = ref(NONE)
const done = ref<ImportSummary | null>(null)

const selectClass = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body'

function reset() {
  parsed.value = null
  nameCol.value = NONE
  emailCol.value = NONE
  tagsCol.value = NONE
  done.value = null
  if (inputRef.value) inputRef.value.value = ''
}

function handleClose() {
  reset()
  emit('close')
}

function handleFile(file: File) {
  const reader = new FileReader()
  reader.onload = () => {
    const result = parseCsv(String(reader.result ?? ''), file.name)
    if (result.headers.length === 0) {
      ui.notifyError(t('import.emptyFile'))
      return
    }
    parsed.value = result
    // Adivinha o mapeamento pelo nome da coluna.
    const guess = (patterns: RegExp) => {
      const i = result.headers.findIndex((h) => patterns.test(h.toLowerCase()))
      return i >= 0 ? String(i) : NONE
    }
    emailCol.value = guess(/e-?mail|correo/)
    nameCol.value = guess(/nome|name|nombre/)
    tagsCol.value = guess(/tag|etiqueta|grupo/)
  }
  reader.onerror = () => ui.notifyError(t('import.readError'))
  reader.readAsText(file, 'utf-8')
}

function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) handleFile(file)
}

const mapped = computed<ImportRow[]>(() => {
  const p = parsed.value
  if (!p || emailCol.value === NONE) return []
  return p.rows.map((row) => ({
    name: nameCol.value === NONE ? '' : (row[Number(nameCol.value)] ?? ''),
    email: (row[Number(emailCol.value)] ?? '').toLowerCase(),
    tags:
      tagsCol.value === NONE
        ? []
        : (row[Number(tagsCol.value)] ?? '')
            .split(/[;|]/)
            .map((s) => s.trim())
            .filter(Boolean),
  }))
})

/** Resumo do que aconteceria — calculado antes de gravar qualquer coisa. */
const preview = computed(() => {
  const existing = new Set(store.subscribers.map((s) => s.email.toLowerCase()))
  const seen = new Set<string>()
  let valid = 0
  let duplicated = 0
  let invalid = 0
  for (const row of mapped.value) {
    if (!EMAIL_RE.test(row.email)) invalid++
    else if (existing.has(row.email) || seen.has(row.email)) duplicated++
    else {
      seen.add(row.email)
      valid++
    }
  }
  return { valid, duplicated, invalid, total: mapped.value.length }
})

function confirm() {
  const summary = store.importSubscribers(mapped.value)
  done.value = summary
  ui.notifySuccess(t('import.successToast', { count: summary.imported }))
}
</script>
