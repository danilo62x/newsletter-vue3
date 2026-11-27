<template>
  <div class="space-y-4">
    <div
      class="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-brand-50 px-4 py-3 dark:bg-brand-500/10"
    >
      <div class="flex items-center gap-3">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-500 text-white">
          <IconBase name="users" :size="18" />
        </span>
        <div class="min-w-0">
          <p class="text-lg font-bold text-heading">
            {{ formatNumber(members.length, locale) }}
            <span class="text-sm font-normal text-muted">
              {{ t('segments.ofTotal', { total: formatNumber(subscribers.length, locale) }) }}
            </span>
          </p>
          <p class="text-xs text-muted">{{ t('segments.liveCount') }}</p>
        </div>
      </div>
      <div v-if="preview.length > 0" class="flex -space-x-2">
        <span v-for="s in preview" :key="s.id" class="rounded-full ring-2 ring-white dark:ring-gray-dark">
          <Avatar :src="s.avatar" :name="s.name" size="sm" />
        </span>
      </div>
    </div>

    <div class="space-y-3">
      <div v-for="(cond, index) in conditions" :key="index" class="rounded-xl border border-themed p-3">
        <div class="grid gap-2 sm:grid-cols-[1fr_1fr_1.2fr_auto]">
          <select
            :value="cond.field"
            :class="control"
            :aria-label="t('segments.field')"
            @change="setCondition(index, { field: ($event.target as HTMLSelectElement).value as ConditionField })"
          >
            <option v-for="f in FIELDS" :key="f" :value="f">{{ t(`segments.fields.${f}`) }}</option>
          </select>
          <select
            :value="cond.operator"
            :class="control"
            :aria-label="t('segments.operator')"
            @change="setCondition(index, { operator: ($event.target as HTMLSelectElement).value as ConditionOperator })"
          >
            <option v-for="op in OPERATORS[cond.field]" :key="op" :value="op">
              {{ t(`segments.operators.${op}`) }}
            </option>
          </select>
          <div class="min-w-0">
            <select
              v-if="isEnumField(cond.field)"
              :value="cond.value"
              :class="`${control} w-full`"
              :aria-label="t('segments.value')"
              @change="setCondition(index, { value: ($event.target as HTMLSelectElement).value })"
            >
              <option v-for="v in enumValues(cond.field)" :key="v" :value="v">
                {{ enumLabel(cond.field, v) }}
              </option>
            </select>
            <input
              v-else-if="cond.field === 'inscricao' && cond.operator !== 'ultimos-dias'"
              type="date"
              :value="cond.value"
              :class="`${control} w-full`"
              :aria-label="t('segments.value')"
              @input="setCondition(index, { value: ($event.target as HTMLInputElement).value })"
            />
            <div v-else-if="cond.field === 'abriu' || cond.field === 'inscricao'" class="flex items-center gap-2">
              <input
                type="number"
                :min="1"
                :value="cond.value"
                :class="`${control} w-full`"
                :aria-label="t('segments.value')"
                @input="setCondition(index, { value: ($event.target as HTMLInputElement).value })"
              />
              <span class="shrink-0 text-xs text-muted">{{ t('segments.days') }}</span>
            </div>
            <input
              v-else
              :value="cond.value"
              :class="`${control} w-full`"
              :placeholder="t('segments.tagPlaceholder')"
              :aria-label="t('segments.value')"
              @input="setCondition(index, { value: ($event.target as HTMLInputElement).value })"
            />
          </div>
          <button
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500"
            :aria-label="t('common.remove')"
            @click="emit('change', conditions.filter((_, i) => i !== index))"
          >
            <IconBase name="trash" :size="16" />
          </button>
        </div>
        <p
          v-if="index < conditions.length - 1"
          class="mt-2 text-[11px] font-semibold tracking-wider text-muted uppercase"
        >
          {{ t('segments.and') }}
        </p>
      </div>

      <p
        v-if="conditions.length === 0"
        class="rounded-xl border border-dashed border-themed px-4 py-6 text-center text-sm text-muted"
      >
        {{ t('segments.emptyConditions') }}
      </p>
    </div>

    <button
      type="button"
      class="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
      @click="emit('change', [...conditions, defaultCondition()])"
    >
      <IconBase name="plus" :size="16" />
      {{ t('segments.addCondition') }}
    </button>
  </div>
</template>

<script setup lang="ts">
/**
 * Construtor de condições com contagem ao vivo: cada mudança refiltra a lista
 * de assinantes de verdade e o número no topo acompanha.
 */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import { segmentMembers } from '@/data/query'
import { formatNumber } from '@/lib/format'
import {
  FIELDS,
  OPERATORS,
  PLAN_VALUES,
  SOURCE_VALUES,
  STATUS_VALUES,
  defaultCondition,
} from './segmentConditions'
import type { ConditionField, ConditionOperator, SegmentCondition, Subscriber } from '@/data/types'

const props = defineProps<{
  conditions: SegmentCondition[]
  subscribers: Subscriber[]
}>()

const emit = defineEmits<{ change: [conditions: SegmentCondition[]] }>()

const { t, locale } = useI18n()

const control =
  'focus-ring rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body placeholder:text-muted'

const members = computed(() => segmentMembers(props.subscribers, props.conditions))
const preview = computed(() => members.value.slice(0, 6))

function isEnumField(field: ConditionField) {
  return field === 'plano' || field === 'status' || field === 'origem'
}

function enumValues(field: ConditionField) {
  if (field === 'plano') return PLAN_VALUES
  if (field === 'status') return STATUS_VALUES
  return SOURCE_VALUES
}

function enumLabel(field: ConditionField, value: string) {
  if (field === 'plano') return t(`plans.${value}.name`)
  if (field === 'status') return t(`subStatuses.${value}`)
  return t(`sources.${value}`)
}

function setCondition(index: number, patch: Partial<SegmentCondition>) {
  emit(
    'change',
    props.conditions.map((c, i) => {
      if (i !== index) return c
      // Trocar o campo troca também os operadores e o valor sugerido.
      if (patch.field && patch.field !== c.field) return defaultCondition(patch.field)
      return { ...c, ...patch }
    })
  )
}

</script>
