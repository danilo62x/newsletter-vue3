<template>
  <div v-if="!campaign || campaign.status !== 'enviada'" class="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
    <EmptyState icon="inbox" :title="t('issue.notFoundTitle')" :description="t('issue.notFoundDesc')">
      <template #action>
        <RouterLink
          to="/edicoes"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="arrow-left" :size="16" />
          {{ t('issue.backToArchive') }}
        </RouterLink>
      </template>
    </EmptyState>
  </div>

  <article v-else class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
    <RouterLink to="/edicoes" class="inline-flex items-center gap-1.5 text-sm font-medium text-brand-500">
      <IconBase name="arrow-left" :size="16" />
      {{ t('issue.backToArchive') }}
    </RouterLink>

    <header class="mt-6">
      <div class="flex flex-wrap items-center gap-2">
        <Badge v-if="campaign.series" color="brand">{{ campaign.series }}</Badge>
        <Badge v-for="tg in campaign.tags" :key="tg" color="gray" icon="tag">{{ tg }}</Badge>
      </div>
      <h1 class="mt-4 text-3xl leading-tight font-bold text-heading sm:text-title-md">{{ campaign.title }}</h1>
      <p class="mt-3 text-base text-muted">{{ campaign.preheader }}</p>

      <div class="mt-6 flex flex-wrap items-center gap-4 border-y border-themed py-4">
        <div class="flex min-w-0 items-center gap-3">
          <Avatar :src="AUTHOR.avatar" :name="AUTHOR.name" size="md" />
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-heading">{{ AUTHOR.name }}</p>
            <p class="truncate text-xs text-muted">
              {{ campaign.sentAt ? formatDate(campaign.sentAt, locale) : '' }} ·
              {{ t('common.readingMinutes', { count: minutes }) }}
            </p>
          </div>
        </div>
        <button
          type="button"
          class="ml-auto inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="share"
        >
          <IconBase name="share" :size="16" />
          {{ t('issue.share') }}
        </button>
      </div>
    </header>

    <img
      :src="nlImage(`capa-${campaign.slug}`, 1200, 700)"
      alt=""
      class="mt-8 aspect-[12/7] w-full rounded-2xl object-cover"
    />

    <div class="mt-10">
      <CampaignBody :blocks="campaign.blocks" />
    </div>

    <div class="mt-12 rounded-2xl border border-themed bg-brand-50/60 p-6 dark:bg-brand-500/10">
      <h2 class="text-lg font-bold text-heading">{{ t('issue.subscribeTitle') }}</h2>
      <p class="mt-1.5 text-sm text-muted">{{ t('issue.subscribeDesc') }}</p>
      <div class="mt-5">
        <SubscribeBox />
      </div>
    </div>

    <section v-if="related.length > 0" class="mt-14">
      <h2 class="text-lg font-bold text-heading">{{ t('issue.related') }}</h2>
      <div class="mt-5 grid gap-6 sm:grid-cols-3">
        <IssueCard v-for="c in related" :key="c.id" :campaign="c" />
      </div>
    </section>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import CampaignBody from '@/components/nl/CampaignBody.vue'
import SubscribeBox from '@/components/nl/SubscribeBox.vue'
import IssueCard from '@/components/nl/IssueCard.vue'
import { useNewsletterStore } from '@/stores/newsletter'
import { useUiStore } from '@/stores/ui'
import { AUTHOR, nlImage } from '@/data/mock'
import { campaignBySlug, readingMinutes, relatedCampaigns } from '@/data/query'
import { formatDate } from '@/lib/format'

const { t, locale } = useI18n()
const route = useRoute()
const store = useNewsletterStore()
const ui = useUiStore()

const slug = computed(() => String(route.params.slug ?? ''))
const campaign = computed(() => campaignBySlug(store.campaigns, slug.value))

usePageTitle(() => campaign.value?.title ?? '')

const related = computed(() =>
  campaign.value ? relatedCampaigns(store.campaigns, campaign.value, 3) : []
)

const minutes = computed(() => (campaign.value ? readingMinutes(campaign.value.blocks) : 1))

function share() {
  if (!campaign.value) return
  const url = `${window.location.origin}/edicao/${campaign.value.slug}`
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(url).catch(() => undefined)
  }
  ui.notifySuccess(t('issue.linkCopied'))
}
</script>
