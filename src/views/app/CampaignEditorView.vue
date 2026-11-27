<template>
  <PageHeader
    :title="draft.title || t('editor.newTitle')"
    :subtitle="t('editor.subtitle')"
    :crumbs="[
      { label: t('appNav.campaigns'), href: '/app/campanhas', icon: 'send' },
      { label: draft.title || t('editor.newTitle') },
    ]"
  >
    <template #action>
      <div class="flex flex-wrap items-center gap-2">
        <CampaignPill v-if="existing" :campaign="existing" />
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="handleSave"
        >
          <IconBase name="check" :size="16" />
          {{ t('common.save') }}
        </button>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="handleSend"
        >
          <IconBase name="send" :size="16" />
          {{ t('editor.sendNow') }}
        </button>
      </div>
    </template>
  </PageHeader>

  <p
    v-if="editor.dirty"
    class="mb-4 flex items-center gap-2 rounded-lg bg-warning-50 px-4 py-2.5 text-xs text-warning-700 dark:bg-warning-500/15 dark:text-warning-500"
  >
    <IconBase name="alert-circle" :size="14" />
    {{ t('editor.unsaved') }}
  </p>

  <!-- Abas -->
  <div class="no-scrollbar mb-6 flex gap-1 overflow-x-auto border-b border-themed" role="tablist">
    <button
      v-for="tb in TABS"
      :key="tb"
      type="button"
      role="tab"
      :aria-selected="tab === tb"
      :class="`-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition ${
        tab === tb
          ? 'border-brand-500 text-brand-600 dark:text-brand-400'
          : 'border-transparent text-muted hover:border-gray-300 hover:text-body dark:hover:border-gray-700'
      }`"
      @click="tab = tb"
    >
      <IconBase :name="TAB_ICON[tb]" :size="16" />
      {{ t(`editor.tabs.${tb}`) }}
    </button>
  </div>

  <!-- Conteúdo -->
  <div v-if="tab === 'content'" class="grid gap-6 xl:grid-cols-2">
    <div class="surface-card min-w-0 rounded-2xl border p-5 shadow-theme-sm md:p-6">
      <div class="space-y-4">
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('editor.titleLabel') }}</span>
          <input
            :value="draft.title"
            :class="control"
            :placeholder="t('editor.titlePlaceholder')"
            @input="editor.patch({ title: ($event.target as HTMLInputElement).value })"
          />
        </label>

        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block">
            <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('editor.series') }}</span>
            <select
              :value="draft.series ?? ''"
              :class="control"
              @change="editor.patch({ series: ($event.target as HTMLSelectElement).value || null })"
            >
              <option value="">{{ t('editor.noSeries') }}</option>
              <option v-for="s in seriesList" :key="s" :value="s">{{ s }}</option>
            </select>
          </label>
          <label class="block">
            <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('editor.tags') }}</span>
            <input
              :value="draft.tags.join(', ')"
              :class="control"
              :placeholder="t('editor.tagsPlaceholder')"
              @input="onTagsInput"
            />
          </label>
        </div>
      </div>

      <div
        class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-themed py-3 text-xs text-muted"
      >
        <span class="inline-flex items-center gap-1.5">
          <IconBase name="clock" :size="13" />
          {{ t('common.readingMinutes', { count: minutes }) }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <IconBase name="type" :size="13" />
          {{ t('editor.words', { count: words }) }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <IconBase name="layers" :size="13" />
          {{ t('editor.blockCount', { count: draft.blocks.length }) }}
        </span>
      </div>

      <div class="mt-6">
        <BlockEditor
          :blocks="draft.blocks"
          @change="editor.setBlock"
          @add="editor.addBlock"
          @remove="editor.removeBlock"
          @move="editor.moveBlock"
        />
      </div>
    </div>

    <div class="min-w-0">
      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm md:p-6">
        <h2 class="mb-4 text-base font-semibold text-heading">{{ t('editor.preview.title') }}</h2>
        <DevicePreview
          :subject="draft.subject || draft.title"
          :preheader="draft.preheader"
          :sender-name="store.publication.senderName"
          :sender-email="store.publication.senderEmail"
        >
          <CampaignBody :blocks="draft.blocks" compact />
        </DevicePreview>
      </div>
    </div>
  </div>

  <!-- Destinatários -->
  <div v-else-if="tab === 'recipients'" class="grid gap-6 lg:grid-cols-3">
    <div class="surface-card min-w-0 rounded-2xl border p-5 shadow-theme-sm md:p-6 lg:col-span-2">
      <h2 class="text-base font-semibold text-heading">{{ t('editor.recipients.title') }}</h2>
      <p class="mt-1 text-sm text-muted">{{ t('editor.recipients.desc') }}</p>

      <div class="mt-5 space-y-3">
        <button
          type="button"
          :class="`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${
            draft.segmentId === null ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-themed'
          }`"
          @click="editor.patch({ segmentId: null })"
        >
          <span
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15"
          >
            <IconBase name="users" :size="18" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-medium text-heading">{{ t('campaigns.allSubscribers') }}</span>
            <span class="block text-xs text-muted">{{ t('editor.recipients.allDesc') }}</span>
          </span>
          <span class="shrink-0 text-sm font-semibold text-heading">{{ formatNumber(activeCount, locale) }}</span>
        </button>

        <button
          v-for="segment in store.segments"
          :key="segment.id"
          type="button"
          :class="`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${
            draft.segmentId === segment.id ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-themed'
          }`"
          @click="editor.patch({ segmentId: segment.id })"
        >
          <span
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white"
            :style="{ backgroundColor: segment.color }"
          >
            <IconBase name="filter" :size="18" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-sm font-medium text-heading">{{ segment.name }}</span>
            <span class="block text-xs text-muted">
              {{ t('segments.conditionCount', { count: segment.conditions.length }) }}
            </span>
          </span>
          <span class="shrink-0 text-sm font-semibold text-heading">
            {{ formatNumber(segmentCountOf(segment.conditions), locale) }}
          </span>
        </button>
      </div>

      <RouterLink to="/app/segmentos" class="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-500">
        <IconBase name="plus" :size="15" />
        {{ t('editor.recipients.manage') }}
      </RouterLink>
    </div>

    <div class="surface-card min-w-0 rounded-2xl border p-5 shadow-theme-sm md:p-6">
      <h2 class="text-base font-semibold text-heading">{{ t('editor.recipients.estimate') }}</h2>
      <p class="mt-4 text-title-md font-bold text-brand-500">{{ formatNumber(recipients.length, locale) }}</p>
      <p class="text-sm text-muted">{{ t('editor.recipients.people') }}</p>

      <div class="mt-5 flex flex-wrap gap-1.5">
        <Avatar v-for="s in recipients.slice(0, 10)" :key="s.id" :src="s.avatar" :name="s.name" size="xs" />
        <span
          v-if="recipients.length > 10"
          class="flex h-7 items-center rounded-full bg-gray-100 px-2 text-[10px] font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300"
        >
          +{{ recipients.length - 10 }}
        </span>
      </div>

      <p
        v-if="recipients.length === 0"
        class="mt-5 rounded-lg bg-warning-50 px-3 py-2 text-xs text-warning-700 dark:bg-warning-500/15 dark:text-warning-500"
      >
        {{ t('editor.recipients.empty') }}
      </p>
    </div>
  </div>

  <!-- Assunto -->
  <div v-else-if="tab === 'subject'" class="grid gap-6 lg:grid-cols-3">
    <div class="surface-card min-w-0 space-y-5 rounded-2xl border p-5 shadow-theme-sm md:p-6 lg:col-span-2">
      <label class="block">
        <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('editor.subject.label') }}</span>
        <input
          :value="draft.subject"
          :class="control"
          :placeholder="t('editor.subject.placeholder')"
          maxlength="120"
          @input="editor.patch({ subject: ($event.target as HTMLInputElement).value })"
        />
        <span class="mt-1 block text-xs text-muted">
          {{ t('editor.subject.counter', { count: draft.subject.length }) }}
        </span>
      </label>

      <label class="block">
        <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('editor.preheader.label') }}</span>
        <input
          :value="draft.preheader"
          :class="control"
          :placeholder="t('editor.preheader.placeholder')"
          maxlength="160"
          @input="editor.patch({ preheader: ($event.target as HTMLInputElement).value })"
        />
        <span class="mt-1 block text-xs text-muted">{{ t('editor.preheader.hint') }}</span>
      </label>

      <div class="rounded-xl border border-themed p-4">
        <div class="flex items-start justify-between gap-4">
          <div class="min-w-0">
            <p class="flex items-center gap-2 text-sm font-medium text-heading">
              <IconBase name="split" :size="16" class-name="text-brand-500" />
              {{ t('editor.ab.title') }}
            </p>
            <p class="mt-0.5 text-xs text-muted">{{ t('editor.ab.desc') }}</p>
          </div>
          <SwitchToggle :model-value="draft.abEnabled" @update:model-value="editor.toggleAb($event)" />
        </div>

        <div v-if="draft.abEnabled" class="mt-4 space-y-3">
          <div class="rounded-lg border border-themed p-3">
            <span class="text-[11px] font-bold text-muted">A</span>
            <p class="mt-1 text-sm text-body">{{ draft.subject || t('editor.preview.noSubject') }}</p>
          </div>
          <label class="block">
            <span class="mb-1.5 block text-[11px] font-bold text-muted">B</span>
            <input
              :value="draft.subjectB"
              :class="control"
              :placeholder="t('editor.ab.placeholder')"
              maxlength="120"
              @input="editor.patch({ subjectB: ($event.target as HTMLInputElement).value })"
            />
          </label>
          <p class="text-xs text-muted">{{ t('editor.ab.hint') }}</p>
        </div>
      </div>

      <div v-if="existing?.subjectB && existing.status === 'enviada'">
        <h3 class="mb-3 text-sm font-semibold text-heading">{{ t('editor.ab.results') }}</h3>
        <AbTestCompare :campaign="existing" bare />
      </div>
    </div>

    <div class="surface-card min-w-0 rounded-2xl border p-5 shadow-theme-sm md:p-6">
      <h2 class="text-base font-semibold text-heading">{{ t('editor.subject.inbox') }}</h2>
      <p class="mt-1 text-xs text-muted">{{ t('editor.subject.inboxHint') }}</p>
      <div class="mt-4 space-y-3">
        <div v-for="(sj, i) in inboxSubjects" :key="i" class="rounded-xl border border-themed p-3">
          <div class="flex items-center gap-2">
            <span
              class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-500 text-[11px] font-bold text-white"
            >
              {{ store.publication.senderName.charAt(0) }}
            </span>
            <span class="min-w-0 flex-1 truncate text-xs font-medium text-heading">
              {{ store.publication.senderName }}
            </span>
            <Badge v-if="draft.abEnabled" color="gray">{{ i === 0 ? 'A' : 'B' }}</Badge>
          </div>
          <p class="mt-2 truncate text-sm font-semibold text-heading">{{ sj || t('editor.preview.noSubject') }}</p>
          <p class="truncate text-xs text-muted">{{ draft.preheader }}</p>
        </div>
      </div>
    </div>
  </div>

  <!-- Agendar -->
  <div v-else class="grid gap-6 lg:grid-cols-3">
    <div class="surface-card min-w-0 rounded-2xl border p-5 shadow-theme-sm md:p-6 lg:col-span-2">
      <h2 class="text-base font-semibold text-heading">{{ t('editor.schedule.title') }}</h2>
      <p class="mt-1 text-sm text-muted">{{ t('editor.schedule.desc') }}</p>

      <div class="mt-5 grid gap-3 sm:grid-cols-3">
        <button
          v-for="mode in MODES"
          :key="mode"
          type="button"
          :class="`rounded-xl border p-4 text-left transition ${
            draft.scheduleMode === mode
              ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10'
              : 'border-themed hover:border-brand-300'
          }`"
          @click="editor.patch({ scheduleMode: mode })"
        >
          <IconBase
            :name="mode === 'agora' ? 'send' : mode === 'agendar' ? 'clock' : 'repeat'"
            :size="18"
            class-name="text-brand-500"
          />
          <p class="mt-2 text-sm font-medium text-heading">{{ t(`editor.schedule.modes.${mode}`) }}</p>
          <p class="mt-0.5 text-xs text-muted">{{ t(`editor.schedule.modeHints.${mode}`) }}</p>
        </button>
      </div>

      <label v-if="draft.scheduleMode !== 'agora'" class="mt-5 block">
        <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('editor.schedule.when') }}</span>
        <input
          type="datetime-local"
          :value="draft.scheduledAt"
          :class="control"
          @input="editor.patch({ scheduledAt: ($event.target as HTMLInputElement).value })"
        />
      </label>

      <div v-if="draft.scheduleMode === 'recorrente'" class="mt-4">
        <span class="mb-2 block text-sm font-medium text-heading">{{ t('editor.schedule.repeat') }}</span>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="r in RECURRENCES"
            :key="r"
            type="button"
            :class="`inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium transition ${
              draft.recurrence === r
                ? 'bg-brand-500 text-white'
                : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
            }`"
            @click="editor.patch({ recurrence: r })"
          >
            {{ t(`editor.schedule.recurrences.${r}`) }}
          </button>
        </div>
      </div>

      <div class="mt-6 flex flex-wrap gap-3 border-t border-themed pt-5">
        <button
          v-if="draft.scheduleMode === 'agora'"
          type="button"
          class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="handleSend"
        >
          <IconBase name="send" :size="16" />
          {{ t('editor.sendTo', { count: recipients.length }) }}
        </button>
        <button
          v-else
          type="button"
          class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="handleSchedule"
        >
          <IconBase name="clock" :size="16" />
          {{ t('editor.scheduleCta') }}
        </button>
        <button
          type="button"
          class="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="handleSave"
        >
          {{ t('editor.saveDraft') }}
        </button>
      </div>
    </div>

    <div class="surface-card min-w-0 rounded-2xl border p-5 shadow-theme-sm md:p-6">
      <h2 class="text-base font-semibold text-heading">{{ t('editor.checklist.title') }}</h2>
      <ul class="mt-4 space-y-3">
        <li v-for="item in checklist" :key="item.key" class="flex items-start gap-2.5">
          <IconBase
            :name="item.ok ? 'check-circle' : 'alert-circle'"
            :size="16"
            :class-name="`mt-0.5 shrink-0 ${item.ok ? 'text-success-500' : 'text-warning-500'}`"
          />
          <span :class="`text-sm ${item.ok ? 'text-body' : 'text-muted'}`">
            {{ t(`editor.checklist.${item.key}`) }}
          </span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import BlockEditor from '@/components/nl/BlockEditor.vue'
import CampaignBody from '@/components/nl/CampaignBody.vue'
import DevicePreview from '@/components/nl/DevicePreview.vue'
import AbTestCompare from '@/components/nl/AbTestCompare.vue'
import CampaignPill from '@/components/nl/CampaignPill.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useNewsletterStore } from '@/stores/newsletter'
import { useEditorStore, fromLocalInput } from '@/stores/editor'
import { useUiStore } from '@/stores/ui'
import {
  activeSubscribers,
  allSeries,
  blockWords,
  campaignById,
  readingMinutes,
  segmentMembers,
} from '@/data/query'
import { formatNumber } from '@/lib/format'
import type { Recurrence, ScheduleMode } from '@/stores/editor'
import type { SegmentCondition } from '@/data/types'

const TABS = ['content', 'recipients', 'subject', 'schedule'] as const
type Tab = (typeof TABS)[number]

const TAB_ICON: Record<Tab, string> = {
  content: 'file-text',
  recipients: 'users',
  subject: 'type',
  schedule: 'calendar',
}

const MODES: ScheduleMode[] = ['agora', 'agendar', 'recorrente']
const RECURRENCES: Recurrence[] = ['semanal', 'quinzenal', 'mensal']

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()

const store = useNewsletterStore()
const editor = useEditorStore()
const ui = useUiStore()

const tab = ref<Tab>('content')

const routeId = computed(() => String(route.params.id ?? 'nova'))
const isNew = computed(() => routeId.value === 'nova')
const existing = computed(() =>
  isNew.value ? undefined : campaignById(store.campaigns, Number(routeId.value))
)

const draft = computed(() => editor.draft)

// Recarregar a cada troca de rota é o que mantém o rascunho colado na campanha.
watch(
  [routeId, existing],
  () => {
    if (isNew.value) editor.startNew()
    else if (existing.value) editor.loadFrom(existing.value)
  },
  { immediate: true }
)

usePageTitle(() => draft.value.title || t('editor.newTitle'))

const seriesList = computed(() => allSeries(store.campaigns))

const activeList = computed(() => activeSubscribers(store.subscribers))
const activeCount = computed(() => activeList.value.length)

/** Contagem de destinatários: filtro de verdade sobre a lista ativa. */
const recipients = computed(() => {
  const segment = store.segments.find((s) => s.id === draft.value.segmentId)
  return segment ? segmentMembers(activeList.value, segment.conditions) : activeList.value
})

const minutes = computed(() => readingMinutes(draft.value.blocks))
const words = computed(() => blockWords(draft.value.blocks))

const inboxSubjects = computed(() =>
  draft.value.abEnabled && draft.value.subjectB
    ? [draft.value.subject, draft.value.subjectB]
    : [draft.value.subject]
)

const checklist = computed(() => [
  { key: 'subject', ok: draft.value.subject.trim().length > 0 },
  { key: 'preheader', ok: draft.value.preheader.trim().length > 0 },
  { key: 'body', ok: blockWords(draft.value.blocks) > 20 },
  { key: 'recipients', ok: recipients.value.length > 0 },
])

const control =
  'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted'

function segmentCountOf(conditions: SegmentCondition[]) {
  return segmentMembers(activeList.value, conditions).length
}

function onTagsInput(e: Event) {
  editor.patch({
    tags: (e.target as HTMLInputElement).value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  })
}

function persist(status?: 'rascunho' | 'agendada') {
  const d = draft.value
  const payload = {
    title: d.title.trim() || t('editor.untitled'),
    subject: d.subject.trim() || d.title.trim() || t('editor.untitled'),
    preheader: d.preheader,
    subjectB: d.abEnabled && d.subjectB.trim() ? d.subjectB.trim() : null,
    blocks: d.blocks,
    segmentId: d.segmentId,
    series: d.series,
    tags: d.tags,
    status: status ?? d.status,
    scheduledAt: status === 'agendada' ? fromLocalInput(d.scheduledAt) : null,
  }

  if (d.id === null) {
    const created = store.addCampaign(payload)
    editor.markClean()
    router.replace(`/app/campanhas/${created.id}`)
    return created.id
  }
  store.updateCampaign(d.id, payload)
  editor.markClean()
  return d.id
}

function handleSave() {
  persist()
  ui.notifySuccess(t('editor.saved'))
}

function handleSchedule() {
  const campaignId = persist('agendada')
  store.scheduleCampaign(campaignId, fromLocalInput(draft.value.scheduledAt))
  ui.notifySuccess(t('editor.scheduled'))
}

function handleSend() {
  if (recipients.value.length === 0) {
    ui.notifyError(t('editor.noRecipients'))
    return
  }
  const campaignId = persist()
  const total = store.sendCampaign(campaignId)
  ui.notifySuccess(t('editor.sent', { count: total }))
  router.push('/app/campanhas')
}
</script>
