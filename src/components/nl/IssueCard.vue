<template>
  <RouterLink
    v-if="variant === 'row'"
    :to="`/edicao/${campaign.slug}`"
    class="flex items-start gap-4 rounded-xl border border-themed p-4 transition hover:border-brand-300 hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
  >
    <img :src="cover" alt="" loading="lazy" class="hidden h-20 w-28 shrink-0 rounded-lg object-cover sm:block" />
    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-center gap-2">
        <Badge v-if="campaign.series" color="brand">{{ campaign.series }}</Badge>
        <span class="text-xs text-muted">{{ date }}</span>
      </div>
      <h3 class="mt-1.5 text-base font-semibold text-heading">{{ campaign.title }}</h3>
      <p class="mt-1 line-clamp-2 text-sm text-muted">{{ excerptFromBlocks(campaign.blocks, 180) }}</p>
      <span class="mt-2 inline-flex items-center gap-1.5 text-xs text-muted">
        <IconBase name="clock" :size="13" />
        {{ t('common.readingMinutes', { count: minutes }) }}
      </span>
    </div>
  </RouterLink>

  <RouterLink
    v-else-if="variant === 'feature'"
    :to="`/edicao/${campaign.slug}`"
    class="surface-card group grid overflow-hidden rounded-2xl border shadow-theme-sm transition hover:shadow-theme-lg lg:grid-cols-2"
  >
    <img :src="cover" alt="" loading="lazy" class="h-56 w-full object-cover lg:h-full" />
    <div class="flex min-w-0 flex-col justify-center p-6 md:p-8">
      <div class="flex flex-wrap items-center gap-2">
        <Badge color="brand" icon="sparkles">{{ t('home.latest.badge') }}</Badge>
        <Badge v-if="campaign.series" color="gray">{{ campaign.series }}</Badge>
      </div>
      <h3 class="mt-4 text-2xl font-bold text-heading">{{ campaign.title }}</h3>
      <p class="mt-3 text-sm leading-relaxed text-muted">{{ excerptFromBlocks(campaign.blocks, 220) }}</p>
      <div class="mt-5 flex flex-wrap items-center gap-4 text-xs text-muted">
        <span class="inline-flex items-center gap-1.5">
          <IconBase name="calendar" :size="14" />
          {{ date }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <IconBase name="clock" :size="14" />
          {{ t('common.readingMinutes', { count: minutes }) }}
        </span>
      </div>
      <span class="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand-500">
        {{ t('home.latest.read') }}
        <IconBase name="arrow-right" :size="16" />
      </span>
    </div>
  </RouterLink>

  <RouterLink
    v-else
    :to="`/edicao/${campaign.slug}`"
    class="surface-card group flex flex-col overflow-hidden rounded-2xl border shadow-theme-sm transition hover:shadow-theme-lg"
  >
    <img :src="cover" alt="" loading="lazy" class="h-40 w-full object-cover" />
    <div class="flex min-w-0 flex-1 flex-col p-5">
      <div class="flex flex-wrap items-center gap-2">
        <Badge v-if="campaign.series" color="brand">{{ campaign.series }}</Badge>
        <span class="text-xs text-muted">{{ date }}</span>
      </div>
      <h3 class="mt-2.5 text-base font-semibold text-heading">{{ campaign.title }}</h3>
      <p class="mt-2 line-clamp-3 flex-1 text-sm text-muted">{{ excerptFromBlocks(campaign.blocks, 160) }}</p>
      <span class="mt-4 inline-flex items-center gap-1.5 text-xs text-muted">
        <IconBase name="clock" :size="13" />
        {{ t('common.readingMinutes', { count: minutes }) }}
      </span>
    </div>
  </RouterLink>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'
import { nlImage } from '@/data/mock'
import { excerptFromBlocks, readingMinutes } from '@/data/query'
import { formatDate } from '@/lib/format'
import type { Campaign } from '@/data/types'

const props = withDefaults(
  defineProps<{
    campaign: Campaign
    /** `feature` é o cartão grande da última edição; `row` é a linha do arquivo. */
    variant?: 'card' | 'feature' | 'row'
  }>(),
  { variant: 'card' }
)

const { t, locale } = useI18n()

const minutes = computed(() => readingMinutes(props.campaign.blocks))
const date = computed(() => (props.campaign.sentAt ? formatDate(props.campaign.sentAt, locale.value) : ''))
const cover = computed(() =>
  nlImage(
    `capa-${props.campaign.slug}`,
    props.variant === 'feature' ? 1200 : 720,
    props.variant === 'feature' ? 700 : 420
  )
)
</script>
