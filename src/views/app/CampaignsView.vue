<template>
  <PageHeader :title="t('campaigns.title')" :subtitle="t('campaigns.subtitle')">
    <template #action>
      <RouterLink
        to="/app/campanhas/nova"
        class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="plus" :size="16" />
        {{ t('campaigns.new') }}
      </RouterLink>
    </template>
  </PageHeader>

  <div class="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <button
      v-for="s in STATUSES"
      :key="s"
      type="button"
      :class="`surface-card rounded-2xl border p-4 text-left transition ${
        status === s ? 'border-brand-500' : 'hover:border-brand-300'
      }`"
      @click="status = status === s ? ALL : s"
    >
      <p class="text-xs text-muted">{{ t(`campaignStatuses.${s}`) }}</p>
      <p class="mt-1 text-title-sm font-bold text-heading">{{ countByStatus(store.campaigns, s) }}</p>
    </button>
    <div
      :class="`surface-card rounded-2xl border p-4 ${late > 0 ? 'border-error-300 dark:border-error-500/40' : ''}`"
    >
      <p class="text-xs text-muted">{{ t('campaignStatuses.atrasada') }}</p>
      <p :class="`mt-1 text-title-sm font-bold ${late > 0 ? 'text-error-500' : 'text-heading'}`">{{ late }}</p>
    </div>
  </div>

  <FilterBar v-model:search="term" :search-placeholder="t('campaigns.searchPlaceholder')">
    <FilterSelect v-model:value="status" :label="t('common.status')">
      <option :value="ALL">{{ t('common.all') }}</option>
      <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`campaignStatuses.${s}`) }}</option>
    </FilterSelect>
    <FilterSelect v-model:value="segment" :label="t('campaigns.segment')">
      <option :value="ALL">{{ t('common.all') }}</option>
      <option value="none">{{ t('campaigns.allSubscribers') }}</option>
      <option v-for="s in store.segments" :key="s.id" :value="String(s.id)">{{ s.name }}</option>
    </FilterSelect>
  </FilterBar>

  <div v-if="filtered.length === 0" class="surface-card rounded-2xl border">
    <EmptyState icon="send" :title="t('campaigns.emptyTitle')" :description="t('campaigns.emptyDesc')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="clearFilters"
        >
          <IconBase name="refresh-cw" :size="16" />
          {{ t('archive.clear') }}
        </button>
      </template>
    </EmptyState>
  </div>

  <div v-else class="surface-card overflow-hidden rounded-2xl border">
    <div class="overflow-x-auto">
      <table class="w-full min-w-[900px] text-left text-sm">
        <thead>
          <tr class="border-b border-themed">
            <th class="px-5 py-3 font-medium text-muted">{{ t('campaigns.campaign') }}</th>
            <th class="px-5 py-3 font-medium text-muted">{{ t('campaigns.date') }}</th>
            <th class="px-5 py-3 font-medium text-muted">{{ t('campaigns.recipients') }}</th>
            <th class="px-5 py-3 font-medium text-muted">{{ t('metrics.openRate') }}</th>
            <th class="px-5 py-3 font-medium text-muted">{{ t('metrics.clickRate') }}</th>
            <th class="px-5 py-3 font-medium text-muted">{{ t('metrics.unsubRate') }}</th>
            <th class="px-5 py-3 text-right font-medium text-muted">{{ t('common.actions') }}</th>
          </tr>
        </thead>
        <tbody>
          <CampaignRow
            v-for="c in filtered"
            :key="c.id"
            :campaign="c"
            :segments="store.segments"
            :subscribers="store.subscribers"
            @duplicate="handleDuplicate"
            @remove="toRemove = $event"
          />
        </tbody>
      </table>
    </div>
    <p class="border-t border-themed px-5 py-3 text-xs text-muted">
      {{ t('campaigns.results', { count: filtered.length }) }}
    </p>
  </div>

  <ModalBase :open="toRemove !== null" :title="t('campaigns.removeTitle')" size="sm" @close="toRemove = null">
    <p class="text-sm text-muted">{{ t('campaigns.removeDesc') }}</p>
    <template #footer>
      <button
        type="button"
        class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="toRemove = null"
      >
        {{ t('common.cancel') }}
      </button>
      <button
        type="button"
        class="rounded-lg bg-error-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-error-600"
        @click="confirmRemove"
      >
        {{ t('common.remove') }}
      </button>
    </template>
  </ModalBase>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import CampaignRow from '@/components/nl/CampaignRow.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useNewsletterStore } from '@/stores/newsletter'
import { useUiStore } from '@/stores/ui'
import { countByStatus, lateCampaigns, searchCampaigns } from '@/data/query'
import type { CampaignStatus } from '@/data/types'

const ALL = '__all__'
const STATUSES: CampaignStatus[] = ['rascunho', 'agendada', 'enviada']

const { t } = useI18n()
usePageTitle(() => t('appNav.campaigns'))

const router = useRouter()
const store = useNewsletterStore()
const ui = useUiStore()

const term = ref('')
const status = ref<string>(ALL)
const segment = ref<string>(ALL)
const toRemove = ref<number | null>(null)

const late = computed(() => lateCampaigns(store.campaigns).length)

const filtered = computed(() => {
  let list = searchCampaigns(store.campaigns, term.value)
  if (status.value !== ALL) list = list.filter((c) => c.status === status.value)
  if (segment.value !== ALL) {
    list =
      segment.value === 'none'
        ? list.filter((c) => c.segmentId === null)
        : list.filter((c) => String(c.segmentId) === segment.value)
  }
  return [...list].sort((a, b) => {
    const at = new Date(a.sentAt ?? a.scheduledAt ?? 0).getTime()
    const bt = new Date(b.sentAt ?? b.scheduledAt ?? 0).getTime()
    return bt - at || b.id - a.id
  })
})

function clearFilters() {
  term.value = ''
  status.value = ALL
  segment.value = ALL
}

function handleDuplicate(id: number) {
  const copy = store.duplicateCampaign(id)
  if (copy) {
    ui.notifySuccess(t('campaigns.duplicated'))
    router.push(`/app/campanhas/${copy.id}`)
  }
}

function confirmRemove() {
  if (toRemove.value === null) return
  store.removeCampaign(toRemove.value)
  toRemove.value = null
  ui.notifySuccess(t('campaigns.removed'))
}
</script>
