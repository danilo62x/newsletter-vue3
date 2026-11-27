<template>
  <PageHeader
    :title="t('subscribers.title')"
    :subtitle="t('subscribers.subtitle', { count: store.subscribers.length })"
  >
    <template #action>
      <button
        type="button"
        class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="importOpen = true"
      >
        <IconBase name="upload" :size="16" />
        {{ t('subscribers.import') }}
      </button>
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
      @click="setStatusCard(s)"
    >
      <p class="text-xs text-muted">{{ t(`subStatuses.${s}`) }}</p>
      <p class="mt-1 text-title-sm font-bold text-heading">
        {{ formatNumber(store.subscribers.filter((x) => x.status === s).length, locale) }}
      </p>
    </button>
    <div class="surface-card rounded-2xl border p-4">
      <p class="text-xs text-muted">{{ t('subscribers.paying') }}</p>
      <p class="mt-1 text-title-sm font-bold text-heading">
        {{ formatNumber(store.subscribers.filter((x) => x.status === 'ativo' && x.plan !== 'gratis').length, locale) }}
      </p>
    </div>
  </div>

  <FilterBar :search="term" :search-placeholder="t('subscribers.searchPlaceholder')" @update:search="onSearch">
    <FilterSelect :value="status" :label="t('common.status')" @update:value="onStatus">
      <option :value="ALL">{{ t('common.all') }}</option>
      <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`subStatuses.${s}`) }}</option>
    </FilterSelect>
    <FilterSelect :value="plan" :label="t('subscribers.plan')" @update:value="onPlan">
      <option :value="ALL">{{ t('common.all') }}</option>
      <option v-for="p in PLANS_LIST" :key="p" :value="p">{{ t(`plans.${p}.name`) }}</option>
    </FilterSelect>
    <template v-if="selected.length > 0" #action>
      <button
        type="button"
        class="inline-flex h-10 items-center gap-2 rounded-lg border border-brand-500 px-4 text-sm font-medium text-brand-600 transition hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/10"
        @click="tagOpen = true"
      >
        <IconBase name="tag" :size="16" />
        {{ t('subscribers.tagSelected', { count: selected.length }) }}
      </button>
    </template>
  </FilterBar>

  <div v-if="filtered.length === 0" class="surface-card rounded-2xl border">
    <EmptyState icon="users" :title="t('subscribers.emptyTitle')" :description="t('subscribers.emptyDesc')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="resetFilters"
        >
          <IconBase name="refresh-cw" :size="16" />
          {{ t('archive.clear') }}
        </button>
      </template>
    </EmptyState>
  </div>

  <template v-else>
    <div class="surface-card overflow-hidden rounded-2xl border">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[860px] text-left text-sm">
          <thead>
            <tr class="border-b border-themed">
              <th class="px-5 py-3">
                <input
                  type="checkbox"
                  :checked="allOnPageSelected"
                  :aria-label="t('subscribers.selectAll')"
                  class="h-4 w-4 rounded border-themed accent-brand-500"
                  @change="toggleAll"
                />
              </th>
              <th class="px-5 py-3 font-medium text-muted">{{ t('subscribers.name') }}</th>
              <th class="px-5 py-3 font-medium text-muted">{{ t('common.status') }}</th>
              <th class="px-5 py-3 font-medium text-muted">{{ t('subscribers.plan') }}</th>
              <th class="px-5 py-3 font-medium text-muted">{{ t('subscribers.tags') }}</th>
              <th class="px-5 py-3 font-medium text-muted">{{ t('subscribers.engagement') }}</th>
              <th class="px-5 py-3 font-medium text-muted">{{ t('subscribers.joined') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="s in rows"
              :key="s.id"
              class="cursor-pointer border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5"
              @click="open = s"
            >
              <td class="px-5 py-3" @click.stop>
                <input
                  type="checkbox"
                  :checked="selected.includes(s.id)"
                  :aria-label="s.name"
                  class="h-4 w-4 rounded border-themed accent-brand-500"
                  @change="toggleOne(s.id)"
                />
              </td>
              <td class="px-5 py-3">
                <div class="flex min-w-0 items-center gap-3">
                  <Avatar :src="s.avatar" :name="s.name" size="sm" />
                  <div class="min-w-0">
                    <p class="truncate font-medium text-heading">{{ s.name }}</p>
                    <p class="truncate text-xs text-muted">{{ s.email }}</p>
                    <div class="mt-0.5">
                      <SourcePill :source="s.source" />
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-5 py-3">
                <SubStatusPill :status="s.status" />
              </td>
              <td class="px-5 py-3">
                <PlanPill :plan="s.plan" />
              </td>
              <td class="px-5 py-3">
                <div class="flex max-w-[160px] flex-wrap gap-1">
                  <span v-if="s.tags.length === 0" class="text-xs text-muted">—</span>
                  <Badge v-for="tg in s.tags.slice(0, 2)" :key="tg" color="gray">{{ tg }}</Badge>
                  <span v-if="s.tags.length > 2" class="text-xs text-muted">+{{ s.tags.length - 2 }}</span>
                </div>
              </td>
              <td class="px-5 py-3">
                <span class="text-body">{{ t('subscribers.opensClicks', { opens: s.opens, clicks: s.clicks }) }}</span>
                <p class="text-xs text-muted">
                  {{ s.lastOpenAt ? formatDate(s.lastOpenAt, locale) : t('subscribers.neverOpened') }}
                </p>
              </td>
              <td class="px-5 py-3 text-body">{{ formatDate(s.joinedAt, locale) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-3 border-t border-themed px-5 py-3">
        <p class="text-xs text-muted">{{ t('subscribers.results', { count: filtered.length }) }}</p>
        <button
          v-if="selected.length > 0"
          type="button"
          class="text-xs font-medium text-brand-500"
          @click="selected = []"
        >
          {{ t('subscribers.clearSelection') }}
        </button>
      </div>
    </div>

    <div class="mt-6">
      <Pagination :page="current" :total-pages="totalPages" @change="page = $event" />
    </div>
  </template>

  <SubscriberDrawer :subscriber="open" :campaigns="store.campaigns" @close="open = null" />
  <ImportCsvDialog :open="importOpen" @close="importOpen = false" />

  <ModalBase
    :open="tagOpen"
    :title="t('subscribers.bulkTagTitle')"
    :subtitle="t('subscribers.bulkTagSubtitle', { count: selected.length })"
    size="sm"
    @close="tagOpen = false"
  >
    <input
      v-model="bulkTag"
      :placeholder="t('subscribers.newTag')"
      class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted"
    />
    <template #footer>
      <button
        type="button"
        class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="tagOpen = false"
      >
        {{ t('common.cancel') }}
      </button>
      <button
        type="button"
        :disabled="!bulkTag.trim()"
        class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
        @click="applyTag"
      >
        {{ t('common.save') }}
      </button>
    </template>
  </ModalBase>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import Pagination from '@/components/ui/Pagination.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import ImportCsvDialog from '@/components/nl/ImportCsvDialog.vue'
import SubscriberDrawer from '@/components/nl/SubscriberDrawer.vue'
import PlanPill from '@/components/nl/PlanPill.vue'
import SourcePill from '@/components/nl/SourcePill.vue'
import SubStatusPill from '@/components/nl/SubStatusPill.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useNewsletterStore } from '@/stores/newsletter'
import { useUiStore } from '@/stores/ui'
import { searchSubscribers } from '@/data/query'
import { formatDate, formatNumber } from '@/lib/format'
import type { Plan, SubStatus, Subscriber } from '@/data/types'

const ALL = '__all__'
const PAGE_SIZE = 12
const STATUSES: SubStatus[] = ['ativo', 'cancelado', 'rejeitado']
const PLANS_LIST: Plan[] = ['gratis', 'mensal', 'anual']

const { t, locale } = useI18n()
usePageTitle(() => t('appNav.subscribers'))

const store = useNewsletterStore()
const ui = useUiStore()

const term = ref('')
const status = ref<string>(ALL)
const plan = ref<string>(ALL)
const page = ref(1)
const selected = ref<number[]>([])
const open = ref<Subscriber | null>(null)
const importOpen = ref(false)
const tagOpen = ref(false)
const bulkTag = ref('')

const filtered = computed(() => {
  let list = searchSubscribers(store.subscribers, term.value)
  if (status.value !== ALL) list = list.filter((s) => s.status === status.value)
  if (plan.value !== ALL) list = list.filter((s) => s.plan === plan.value)
  return [...list].sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime())
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)))
const current = computed(() => Math.min(page.value, totalPages.value))
const rows = computed(() => filtered.value.slice((current.value - 1) * PAGE_SIZE, current.value * PAGE_SIZE))

const allOnPageSelected = computed(
  () => rows.value.length > 0 && rows.value.every((r) => selected.value.includes(r.id))
)

function toggleAll() {
  if (allOnPageSelected.value) {
    selected.value = selected.value.filter((id) => !rows.value.some((r) => r.id === id))
  } else {
    selected.value = [...new Set([...selected.value, ...rows.value.map((r) => r.id)])]
  }
}

function toggleOne(id: number) {
  selected.value = selected.value.includes(id)
    ? selected.value.filter((x) => x !== id)
    : [...selected.value, id]
}

function applyTag() {
  const changed = store.tagSubscribers(selected.value, bulkTag.value)
  tagOpen.value = false
  bulkTag.value = ''
  selected.value = []
  ui.notifySuccess(t('subscribers.bulkTagged', { count: changed }))
}

function resetFilters() {
  term.value = ''
  status.value = ALL
  plan.value = ALL
  page.value = 1
}

function setStatusCard(s: SubStatus) {
  status.value = status.value === s ? ALL : s
  page.value = 1
}

function onSearch(v: string) {
  term.value = v
  page.value = 1
}

function onStatus(v: string) {
  status.value = v
  page.value = 1
}

function onPlan(v: string) {
  plan.value = v
  page.value = 1
}
</script>
