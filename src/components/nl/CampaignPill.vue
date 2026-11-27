<template>
  <Badge v-if="late" color="error" icon="alert-triangle">{{ t('campaignStatuses.atrasada') }}</Badge>
  <Badge v-else :color="CAMPAIGN_COLOR[campaign.status]" :icon="CAMPAIGN_ICON[campaign.status]">
    {{ t(`campaignStatuses.${campaign.status}`) }}
  </Badge>
</template>

<script setup lang="ts">
/**
 * Estado da campanha. "Atrasada" não é um status gravado: é derivado de uma
 * campanha ainda agendada com data no passado.
 */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import { isLate } from '@/data/query'
import type { Campaign, CampaignStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const props = defineProps<{ campaign: Campaign }>()

const { t } = useI18n()

const CAMPAIGN_COLOR: Record<CampaignStatus, Color> = {
  rascunho: 'gray',
  agendada: 'warning',
  enviada: 'success',
}

const CAMPAIGN_ICON: Record<CampaignStatus, string> = {
  rascunho: 'edit',
  agendada: 'clock',
  enviada: 'check-circle',
}

const late = computed(() => isLate(props.campaign))
</script>
