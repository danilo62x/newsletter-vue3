<template>
  <div class="min-w-0">
    <div class="flex items-baseline gap-1.5">
      <span :class="`text-sm font-semibold ${empty ? 'text-muted' : 'text-heading'}`">
        {{ formatRate(value, locale) }}
      </span>
      <span v-if="label" class="truncate text-xs text-muted">{{ label }}</span>
    </div>
    <div v-if="bar" class="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
      <div
        :class="`h-full rounded-full ${empty ? 'bg-gray-300 dark:bg-gray-700' : BAR[tone]}`"
        :style="{ width: `${Math.min(100, ((value ?? 0) / (max || 1)) * 100)}%` }"
      />
    </div>
    <span v-if="empty" class="sr-only">{{ t('metrics.notSentYet') }}</span>
  </div>
</template>

<script setup lang="ts">
/**
 * Uma taxa derivada. O componente nunca recebe porcentagem pronta: recebe o
 * número calculado em `query.ts` (ou `null`) e decide como mostrar.
 */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { formatRate } from '@/data/query'

const props = withDefaults(
  defineProps<{
    /** `null` quando a campanha ainda não foi enviada — mostra "—", nunca 0%. */
    value: number | null
    label?: string
    /** Barrinha proporcional; `max` normaliza a largura entre as linhas. */
    bar?: boolean
    max?: number
    tone?: 'brand' | 'success' | 'warning' | 'error'
  }>(),
  { bar: false, max: 1, tone: 'brand' }
)

const { t, locale } = useI18n()

const BAR: Record<string, string> = {
  brand: 'bg-brand-500',
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  error: 'bg-error-500',
}

const empty = computed(() => props.value === null)
</script>
