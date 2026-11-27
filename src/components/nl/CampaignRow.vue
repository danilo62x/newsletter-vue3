<template>
  <tr class="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">
    <td class="px-5 py-4">
      <div class="min-w-0 max-w-md">
        <RouterLink
          :to="`/app/campanhas/${campaign.id}`"
          class="block truncate font-medium text-heading hover:text-brand-500"
        >
          {{ campaign.title }}
        </RouterLink>
        <p class="mt-0.5 truncate text-xs text-muted">{{ campaign.subject }}</p>
        <div class="mt-1.5 flex flex-wrap items-center gap-2">
          <CampaignPill :campaign="campaign" />
          <span
            v-if="campaign.subjectB"
            class="inline-flex items-center gap-1 rounded-full bg-blue-light-50 px-2 py-0.5 text-[11px] font-medium text-blue-light-700 dark:bg-blue-light-500/15 dark:text-blue-light-500"
          >
            <IconBase name="split" :size="11" />
            {{ t('campaigns.abBadge') }}
          </span>
        </div>
      </div>
    </td>
    <td class="px-5 py-4 text-sm">
      <span :class="late ? 'font-medium text-error-500' : 'text-body'">{{ when }}</span>
      <p v-if="late" class="mt-0.5 text-xs text-error-500">{{ t('campaigns.lateHint') }}</p>
    </td>
    <td class="px-5 py-4 text-sm">
      <span v-if="segment" class="inline-flex items-center gap-1.5 text-body">
        <span class="h-2 w-2 shrink-0 rounded-full" :style="{ backgroundColor: segment.color }" />
        <span class="truncate">{{ segment.name }}</span>
      </span>
      <span v-else class="text-muted">{{ t('campaigns.allSubscribers') }}</span>
      <p class="mt-0.5 text-xs text-muted">
        {{
          campaign.status === 'enviada'
            ? t('campaigns.sentCount', { count: estimated })
            : t('campaigns.estimated', { count: estimated })
        }}
      </p>
    </td>
    <td class="px-5 py-4">
      <RateCell :value="r.openRate" bar :max="0.8" tone="success" />
    </td>
    <td class="px-5 py-4">
      <RateCell :value="r.clickRate" bar :max="0.4" tone="brand" />
    </td>
    <td class="px-5 py-4">
      <RateCell :value="r.unsubRate" tone="error" />
      <p v-if="campaign.status === 'enviada'" class="mt-0.5 text-xs text-muted">
        {{ formatNumber(campaign.unsubscribed, locale) }}
      </p>
    </td>
    <td class="px-5 py-4">
      <div class="flex items-center justify-end gap-1">
        <RouterLink
          :to="`/app/campanhas/${campaign.id}`"
          class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-500"
          :aria-label="t('common.edit')"
          :title="t('common.edit')"
        >
          <IconBase name="edit" :size="15" />
        </RouterLink>
        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-500"
          :aria-label="t('campaigns.duplicate')"
          :title="t('campaigns.duplicate')"
          @click="emit('duplicate', campaign.id)"
        >
          <IconBase name="copy" :size="15" />
        </button>
        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500"
          :aria-label="t('common.remove')"
          :title="t('common.remove')"
          @click="emit('remove', campaign.id)"
        >
          <IconBase name="trash" :size="15" />
        </button>
      </div>
    </td>
  </tr>
</template>

<script setup lang="ts">
/** Uma linha da tabela de campanhas. Toda taxa aqui é derivada em `query.ts`. */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import RateCell from './RateCell.vue'
import CampaignPill from './CampaignPill.vue'
import { isLate, rates, recipientsOf, segmentById } from '@/data/query'
import { formatDateTime, formatNumber } from '@/lib/format'
import type { Campaign, Segment, Subscriber } from '@/data/types'

const props = defineProps<{
  campaign: Campaign
  segments: Segment[]
  subscribers: Subscriber[]
}>()

const emit = defineEmits<{ duplicate: [id: number]; remove: [id: number] }>()

const { t, locale } = useI18n()

const r = computed(() => rates(props.campaign))
const segment = computed(() => segmentById(props.segments, props.campaign.segmentId))
const late = computed(() => isLate(props.campaign))
const estimated = computed(() =>
  props.campaign.status === 'enviada'
    ? props.campaign.sent
    : recipientsOf(props.campaign, props.segments, props.subscribers).length
)

const when = computed(() => {
  if (props.campaign.status === 'enviada' && props.campaign.sentAt) {
    return formatDateTime(props.campaign.sentAt, locale.value)
  }
  return props.campaign.scheduledAt ? formatDateTime(props.campaign.scheduledAt, locale.value) : '—'
})
</script>
