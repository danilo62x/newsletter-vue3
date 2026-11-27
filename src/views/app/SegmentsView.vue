<template>
  <PageHeader :title="t('segments.title')" :subtitle="t('segments.subtitle')">
    <template #action>
      <button
        type="button"
        class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="startNew"
      >
        <IconBase name="plus" :size="16" />
        {{ t('segments.new') }}
      </button>
    </template>
  </PageHeader>

  <div v-if="store.segments.length === 0" class="surface-card rounded-2xl border">
    <EmptyState icon="filter" :title="t('segments.emptyTitle')" :description="t('segments.emptyDesc')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="startNew"
        >
          <IconBase name="plus" :size="16" />
          {{ t('segments.new') }}
        </button>
      </template>
    </EmptyState>
  </div>

  <div v-else class="grid gap-6 lg:grid-cols-2">
    <div
      v-for="segment in store.segments"
      :key="segment.id"
      class="surface-card rounded-2xl border p-5 shadow-theme-sm md:p-6"
    >
      <div class="flex items-start justify-between gap-3">
        <div class="flex min-w-0 items-start gap-3">
          <span
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white"
            :style="{ backgroundColor: segment.color }"
          >
            <IconBase name="filter" :size="20" />
          </span>
          <div class="min-w-0">
            <h2 class="truncate text-base font-semibold text-heading">{{ segment.name }}</h2>
            <p class="mt-0.5 text-xs text-muted">
              {{ t('segments.conditionCount', { count: segment.conditions.length }) }}
            </p>
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-1">
          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-500"
            :aria-label="t('common.edit')"
            @click="startEdit(segment)"
          >
            <IconBase name="edit" :size="15" />
          </button>
          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500"
            :aria-label="t('common.remove')"
            @click="toRemove = segment.id"
          >
            <IconBase name="trash" :size="15" />
          </button>
        </div>
      </div>

      <div class="mt-5 flex items-end justify-between gap-3">
        <div class="min-w-0">
          <p class="text-title-sm font-bold text-heading">
            {{ formatNumber(membersOf(segment.conditions).length, locale) }}
          </p>
          <p class="text-xs text-muted">{{ t('segments.people', { share: shareOf(segment.conditions) }) }}</p>
        </div>
        <div class="flex -space-x-2">
          <span
            v-for="s in membersOf(segment.conditions).slice(0, 5)"
            :key="s.id"
            class="rounded-full ring-2 ring-white dark:ring-gray-dark"
          >
            <Avatar :src="s.avatar" :name="s.name" size="xs" />
          </span>
        </div>
      </div>

      <div class="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
        <div
          class="h-full rounded-full"
          :style="{ width: `${shareOf(segment.conditions)}%`, backgroundColor: segment.color }"
        />
      </div>

      <ul class="mt-4 space-y-1.5">
        <li v-for="(c, i) in segment.conditions" :key="i" class="flex items-center gap-2 text-xs text-muted">
          <IconBase name="corner-down-right" :size="13" class-name="text-gray-400" />
          <span class="truncate">
            {{ t(`segments.fields.${c.field}`) }} · {{ t(`segments.operators.${c.operator}`) }} ·
            <span class="font-medium text-body">{{ c.value }}</span>
          </span>
        </li>
      </ul>
    </div>
  </div>

  <ModalBase
    :open="editing !== null"
    :title="editing?.id === null ? t('segments.new') : t('segments.edit')"
    :subtitle="t('segments.modalSubtitle')"
    size="xl"
    @close="editing = null"
  >
    <div v-if="editing" class="space-y-5">
      <div class="grid gap-4 sm:grid-cols-[1fr_auto]">
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('segments.name') }}</span>
          <input
            v-model="editing.name"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted"
            :placeholder="t('segments.namePlaceholder')"
          />
        </label>
        <div>
          <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('segments.color') }}</span>
          <div class="flex gap-2">
            <button
              v-for="c in COLORS"
              :key="c"
              type="button"
              :aria-label="c"
              :class="`h-9 w-9 rounded-lg border-2 transition ${
                editing.color === c ? 'border-heading' : 'border-transparent'
              }`"
              :style="{ backgroundColor: c }"
              @click="editing.color = c"
            />
          </div>
        </div>
      </div>

      <SegmentBuilder
        :conditions="editing.conditions"
        :subscribers="store.subscribers"
        @change="editing.conditions = $event"
      />
    </div>

    <template #footer>
      <button
        type="button"
        class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="editing = null"
      >
        {{ t('common.cancel') }}
      </button>
      <button
        type="button"
        class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="save"
      >
        {{ t('common.save') }}
      </button>
    </template>
  </ModalBase>

  <ModalBase :open="toRemove !== null" :title="t('segments.removeTitle')" size="sm" @close="toRemove = null">
    <p class="text-sm text-muted">{{ t('segments.removeDesc') }}</p>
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
import ModalBase from '@/components/ui/ModalBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Avatar from '@/components/ui/Avatar.vue'
import SegmentBuilder from '@/components/nl/SegmentBuilder.vue'
import { defaultCondition } from '@/components/nl/segmentConditions'
import { usePageTitle } from '@/composables/usePageTitle'
import { useNewsletterStore } from '@/stores/newsletter'
import { useUiStore } from '@/stores/ui'
import { activeSubscribers, segmentMembers } from '@/data/query'
import { formatNumber } from '@/lib/format'
import type { Segment, SegmentCondition } from '@/data/types'

const COLORS = ['#465fff', '#12b76a', '#f79009', '#0ba5ec', '#f04438', '#7592ff']

interface Editing {
  id: number | null
  name: string
  color: string
  conditions: SegmentCondition[]
}

const { t, locale } = useI18n()
usePageTitle(() => t('appNav.segments'))

const store = useNewsletterStore()
const ui = useUiStore()

const editing = ref<Editing | null>(null)
const toRemove = ref<number | null>(null)

const active = computed(() => activeSubscribers(store.subscribers))

function membersOf(conditions: SegmentCondition[]) {
  return segmentMembers(active.value, conditions)
}

function shareOf(conditions: SegmentCondition[]) {
  return active.value.length ? Math.round((membersOf(conditions).length / active.value.length) * 100) : 0
}

function startNew() {
  editing.value = { id: null, name: '', color: COLORS[0], conditions: [defaultCondition()] }
}

function startEdit(segment: Segment) {
  editing.value = {
    id: segment.id,
    name: segment.name,
    color: segment.color,
    conditions: segment.conditions.map((c) => ({ ...c })),
  }
}

function save() {
  const value = editing.value
  if (!value) return
  const name = value.name.trim() || t('segments.untitled')
  if (value.id === null) {
    store.addSegment({ name, color: value.color, conditions: value.conditions })
    ui.notifySuccess(t('segments.created'))
  } else {
    store.updateSegment(value.id, { name, color: value.color, conditions: value.conditions })
    ui.notifySuccess(t('segments.updated'))
  }
  editing.value = null
}

function confirmRemove() {
  if (toRemove.value !== null) store.removeSegment(toRemove.value)
  toRemove.value = null
  ui.notifySuccess(t('segments.removed'))
}
</script>
