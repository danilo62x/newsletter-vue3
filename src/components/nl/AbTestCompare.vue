<template>
  <p v-if="!variants" class="rounded-xl border border-dashed border-themed px-4 py-6 text-center text-sm text-muted">
    {{ t('reports.noAb') }}
  </p>

  <div v-else-if="bare" class="grid gap-4 sm:grid-cols-2">
    <AbVariantCard v-for="v in variants" :key="v.key" :variant="v" :best="best" />
  </div>

  <div v-else class="surface-card rounded-2xl border p-5 shadow-theme-sm md:p-6">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h3 class="text-base font-semibold text-heading">{{ t('reports.abTitle') }}</h3>
      <span class="truncate text-xs text-muted">{{ campaign.title }}</span>
    </div>
    <div class="grid gap-4 sm:grid-cols-2">
      <AbVariantCard v-for="v in variants" :key="v.key" :variant="v" :best="best" />
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Teste A/B de assunto: as duas variantes lado a lado, com a vencedora
 * (maior abertura) marcada. A divisão dos envios é derivada da campanha.
 */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import AbVariantCard from './AbVariantCard.vue'
import { abVariants } from '@/data/query'
import type { Campaign } from '@/data/types'

const props = withDefaults(
  defineProps<{
    campaign: Campaign
    /** Sem moldura, para encaixar dentro de outro cartão. */
    bare?: boolean
  }>(),
  { bare: false }
)

const { t } = useI18n()

const variants = computed(() => abVariants(props.campaign))
const best = computed(() => Math.max(...(variants.value ?? []).map((v) => v.openRate), 0.0001))
</script>
