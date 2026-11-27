<template>
  <div
    :class="`relative rounded-xl border p-4 transition ${
      variant.winner
        ? 'border-success-300 bg-success-50/60 dark:border-success-500/40 dark:bg-success-500/10'
        : 'border-themed'
    }`"
  >
    <div class="flex items-center justify-between gap-2">
      <span
        :class="`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${
          variant.winner ? 'bg-success-500 text-white' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
        }`"
      >
        {{ variant.key }}
      </span>
      <span
        v-if="variant.winner"
        class="inline-flex items-center gap-1 rounded-full bg-success-500 px-2 py-0.5 text-[11px] font-semibold text-white"
      >
        <IconBase name="crown" :size="11" />
        {{ t('reports.winner') }}
      </span>
    </div>

    <p class="mt-3 text-sm font-medium text-heading">{{ variant.subject }}</p>

    <div class="mt-4 flex items-end justify-between gap-2">
      <div class="min-w-0">
        <p class="text-title-sm font-bold text-heading">{{ formatRate(variant.openRate, locale) }}</p>
        <p class="text-xs text-muted">{{ t('metrics.openRate') }}</p>
      </div>
      <p class="text-right text-xs text-muted">
        {{
          t('reports.abSplit', {
            opened: formatNumber(variant.opened, locale),
            sent: formatNumber(variant.sent, locale),
          })
        }}
      </p>
    </div>

    <div class="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
      <div
        :class="`h-full rounded-full ${variant.winner ? 'bg-success-500' : 'bg-gray-300 dark:bg-gray-600'}`"
        :style="{ width: `${(variant.openRate / best) * 100}%` }"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { formatRate } from '@/data/query'
import { formatNumber } from '@/lib/format'
import type { AbVariant } from '@/data/types'

defineProps<{
  variant: AbVariant
  best: number
}>()

const { t, locale } = useI18n()
</script>
