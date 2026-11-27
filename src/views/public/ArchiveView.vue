<template>
  <div class="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
    <header class="max-w-2xl">
      <h1 class="text-title-sm font-bold text-heading">{{ t('archive.title') }}</h1>
      <p class="mt-3 text-sm text-muted">{{ t('archive.subtitle', { count: published.length }) }}</p>
    </header>

    <div class="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center">
      <div class="relative w-full lg:max-w-sm">
        <span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
          <IconBase name="search" :size="16" />
        </span>
        <input
          v-model="term"
          :placeholder="t('archive.searchPlaceholder')"
          class="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent pr-3 pl-9 text-sm text-body placeholder:text-muted"
        />
      </div>
      <div class="flex flex-wrap gap-3">
        <select v-model="series" :class="selectClass" :aria-label="t('archive.series')">
          <option :value="ALL">{{ t('archive.allSeries') }}</option>
          <option v-for="s in seriesList" :key="s" :value="s">{{ s }}</option>
        </select>
        <select v-model="tag" :class="selectClass" :aria-label="t('archive.tag')">
          <option :value="ALL">{{ t('archive.allTags') }}</option>
          <option v-for="tg in tagList" :key="tg" :value="tg">{{ tg }}</option>
        </select>
        <button
          v-if="term || series !== ALL || tag !== ALL"
          type="button"
          class="inline-flex h-11 items-center gap-1.5 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="clearFilters"
        >
          <IconBase name="x" :size="15" />
          {{ t('archive.clear') }}
        </button>
      </div>
    </div>

    <p class="mt-4 text-xs text-muted">{{ t('archive.results', { count: filtered.length }) }}</p>

    <EmptyState
      v-if="groups.length === 0"
      icon="inbox"
      :title="t('archive.emptyTitle')"
      :description="t('archive.emptyDesc')"
    >
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="clearFilters"
        >
          <IconBase name="refresh-cw" :size="16" />
          {{ t('archive.clear') }}
        </button>
      </template>
    </EmptyState>

    <div v-else class="mt-8 space-y-10">
      <section v-for="group in groups" :key="group.key">
        <h2 class="mb-4 text-sm font-semibold tracking-wider text-muted uppercase">
          {{ monthLabel(group.year, group.month) }}
        </h2>
        <div class="space-y-3">
          <IssueCard v-for="c in group.items" :key="c.id" :campaign="c" variant="row" />
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IssueCard from '@/components/nl/IssueCard.vue'
import { useNewsletterStore } from '@/stores/newsletter'
import { allCampaignTags, allSeries, groupByMonth, publishedCampaigns, searchCampaigns } from '@/data/query'

const ALL = '__all__'

const { t, locale } = useI18n()
usePageTitle(() => t('archive.title'))

const store = useNewsletterStore()

const term = ref('')
const series = ref(ALL)
const tag = ref(ALL)

const published = computed(() => publishedCampaigns(store.campaigns))
const seriesList = computed(() => allSeries(published.value))
const tagList = computed(() => allCampaignTags(published.value))

const filtered = computed(() => {
  let list = searchCampaigns(published.value, term.value)
  if (series.value !== ALL) list = list.filter((c) => c.series === series.value)
  if (tag.value !== ALL) list = list.filter((c) => c.tags.includes(tag.value))
  return list
})

const groups = computed(() => groupByMonth(filtered.value))

const selectClass = 'focus-ring h-11 rounded-lg border border-themed bg-transparent px-3 text-sm text-body'

function monthLabel(year: number, month: number) {
  const lang = locale.value === 'pt-BR' ? 'pt-BR' : locale.value === 'es' ? 'es-ES' : 'en-US'
  return new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(new Date(year, month, 1))
}

function clearFilters() {
  term.value = ''
  series.value = ALL
  tag.value = ALL
}
</script>
