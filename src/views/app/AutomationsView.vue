<template>
  <PageHeader :title="t('automations.title')" :subtitle="t('automations.subtitle')" />

  <div class="grid gap-4 sm:grid-cols-3">
    <KpiCard
      :title="t('automations.activeCount')"
      :value="`${activeCount}/${store.automations.length}`"
      icon="repeat"
      accent="success"
      :hint="t('automations.activeHint')"
    />
    <KpiCard
      :title="t('automations.totalSent')"
      :value="formatNumber(totalSent, locale)"
      icon="send"
      accent="brand"
      :hint="t('automations.totalSentHint')"
    />
    <KpiCard
      :title="t('metrics.openRate')"
      :value="formatRate(totalSent > 0 ? totalOpened / totalSent : null, locale)"
      icon="mail-open"
      accent="info"
      :hint="t('automations.openHint')"
    />
  </div>

  <div class="mt-6 mb-5 flex flex-wrap gap-2">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :class="`inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium transition ${
        filter === option.value
          ? 'bg-brand-500 text-white'
          : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
      }`"
      @click="filter = option.value"
    >
      {{ option.label }}
    </button>
  </div>

  <div v-if="visible.length === 0" class="surface-card rounded-2xl border">
    <EmptyState icon="repeat" :title="t('automations.emptyTitle')" :description="t('automations.emptyDesc')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="filter = ALL"
        >
          <IconBase name="refresh-cw" :size="16" />
          {{ t('archive.clear') }}
        </button>
      </template>
    </EmptyState>
  </div>

  <div v-else class="space-y-6">
    <AutomationFlow
      v-for="automation in visible"
      :key="automation.id"
      :automation="automation"
      removable
      @toggle="handleToggle"
      @remove="toRemove = $event"
    />
  </div>

  <ModalBase :open="toRemove !== null" :title="t('automations.removeTitle')" size="sm" @close="toRemove = null">
    <p class="text-sm text-muted">{{ t('automations.removeDesc') }}</p>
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
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import AutomationFlow from '@/components/nl/AutomationFlow.vue'
import KpiCard from '@/components/nl/KpiCard.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useNewsletterStore } from '@/stores/newsletter'
import { useUiStore } from '@/stores/ui'
import { automationSent, formatRate } from '@/data/query'
import { formatNumber } from '@/lib/format'

const ALL = '__all__'

const { t, locale } = useI18n()
usePageTitle(() => t('appNav.automations'))

const store = useNewsletterStore()
const ui = useUiStore()

const filter = ref(ALL)
const toRemove = ref<number | null>(null)

const options = computed(() => [
  { value: ALL, label: t('common.all') },
  { value: 'active', label: t('automations.active') },
  { value: 'paused', label: t('automations.paused') },
])

const visible = computed(() => {
  if (filter.value === 'active') return store.automations.filter((a) => a.active)
  if (filter.value === 'paused') return store.automations.filter((a) => !a.active)
  return store.automations
})

const totalSent = computed(() => store.automations.reduce((total, a) => total + automationSent(a), 0))
const totalOpened = computed(() =>
  store.automations.reduce((total, a) => total + a.steps.reduce((s, st) => s + st.opened, 0), 0)
)
const activeCount = computed(() => store.automations.filter((a) => a.active).length)

function handleToggle(id: number) {
  const automation = store.automations.find((a) => a.id === id)
  store.toggleAutomation(id)
  if (automation) {
    ui.notifySuccess(automation.active ? t('automations.pausedToast') : t('automations.activatedToast'))
  }
}

function confirmRemove() {
  if (toRemove.value !== null) store.removeAutomation(toRemove.value)
  toRemove.value = null
  ui.notifySuccess(t('automations.removed'))
}
</script>
