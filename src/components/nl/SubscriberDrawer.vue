<template>
  <Drawer
    :open="open"
    :title="subscriber?.name ?? ''"
    :subtitle="subscriber?.email ?? ''"
    width="max-w-lg"
    @close="emit('close')"
  >
    <div v-if="subscriber" class="space-y-6">
      <div class="flex items-center gap-4">
        <Avatar :src="subscriber.avatar" :name="subscriber.name" size="xl" />
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <SubStatusPill :status="subscriber.status" />
            <PlanPill :plan="subscriber.plan" />
          </div>
          <p class="mt-2 truncate text-sm text-muted">{{ subscriber.email }}</p>
          <div class="mt-1">
            <SourcePill :source="subscriber.source" />
          </div>
        </div>
      </div>

      <div class="grid grid-cols-3 gap-3">
        <div class="rounded-xl border border-themed p-3 text-center">
          <p class="text-lg font-bold text-heading">{{ formatNumber(subscriber.opens, locale) }}</p>
          <p class="text-xs text-muted">{{ t('subscribers.opens') }}</p>
        </div>
        <div class="rounded-xl border border-themed p-3 text-center">
          <p class="text-lg font-bold text-heading">{{ formatNumber(subscriber.clicks, locale) }}</p>
          <p class="text-xs text-muted">{{ t('subscribers.clicks') }}</p>
        </div>
        <div class="rounded-xl border border-themed p-3 text-center">
          <p class="text-lg font-bold text-heading">
            {{ subscriber.lastOpenAt ? formatDate(subscriber.lastOpenAt, locale) : '—' }}
          </p>
          <p class="text-xs text-muted">{{ t('subscribers.lastOpen') }}</p>
        </div>
      </div>

      <div>
        <h4 class="text-sm font-semibold text-heading">{{ t('subscribers.tags') }}</h4>
        <div class="mt-2 flex flex-wrap gap-2">
          <span v-if="subscriber.tags.length === 0" class="text-sm text-muted">{{ t('subscribers.noTags') }}</span>
          <Badge v-for="tg in subscriber.tags" :key="tg" color="gray" icon="tag">{{ tg }}</Badge>
        </div>
        <div class="mt-3 flex gap-2">
          <input
            v-model="tag"
            :placeholder="t('subscribers.newTag')"
            class="focus-ring min-w-0 flex-1 rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body placeholder:text-muted"
            @keydown.enter.prevent="addTag"
          />
          <button
            type="button"
            class="shrink-0 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="addTag"
          >
            {{ t('common.add') }}
          </button>
        </div>
      </div>

      <div>
        <h4 class="text-sm font-semibold text-heading">{{ t('subscribers.history') }}</h4>
        <ol class="mt-3 space-y-3">
          <li v-for="(ev, i) in events" :key="i" class="flex items-start gap-3">
            <span
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
            >
              <IconBase :name="EVENT_ICON[ev.key]" :size="14" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="text-sm text-body">
                {{ ev.label ? t('subscribers.events.campaign', { title: ev.label }) : t(`subscribers.events.${ev.key}`) }}
              </p>
              <p class="text-xs text-muted">{{ formatDateTime(ev.at, locale) }}</p>
            </div>
          </li>
        </ol>
      </div>
    </div>

    <template v-if="subscriber" #footer>
      <div class="flex flex-wrap gap-2">
        <button
          v-if="subscriber.status === 'ativo'"
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:hover:bg-error-500/10"
          @click="cancelSubscriber"
        >
          <IconBase name="user-minus" :size="16" />
          {{ t('subscribers.cancel') }}
        </button>
        <button
          v-else
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="reactivateSubscriber"
        >
          <IconBase name="user-check" :size="16" />
          {{ t('subscribers.reactivate') }}
        </button>
        <button
          type="button"
          class="inline-flex h-10 items-center rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="emit('close')"
        >
          {{ t('common.close') }}
        </button>
      </div>
    </template>
  </Drawer>
</template>

<script setup lang="ts">
/** Ficha do assinante com o histórico montado a partir das datas dele. */
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Drawer from '@/components/ui/Drawer.vue'
import Avatar from '@/components/ui/Avatar.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'
import PlanPill from './PlanPill.vue'
import SourcePill from './SourcePill.vue'
import SubStatusPill from './SubStatusPill.vue'
import { subscriberTimeline } from '@/data/query'
import { formatDate, formatDateTime, formatNumber } from '@/lib/format'
import { useNewsletterStore } from '@/stores/newsletter'
import { useUiStore } from '@/stores/ui'
import type { Campaign, Subscriber } from '@/data/types'

const props = defineProps<{
  subscriber: Subscriber | null
  campaigns: Campaign[]
}>()

const emit = defineEmits<{ close: [] }>()

const EVENT_ICON: Record<string, string> = {
  joined: 'user-plus',
  opened: 'mail-open',
  clicked: 'mouse-pointer',
  canceled: 'user-minus',
  campaign: 'send',
}

const { t, locale } = useI18n()
const store = useNewsletterStore()
const ui = useUiStore()

const tag = ref('')

const open = computed(() => props.subscriber !== null)
const events = computed(() =>
  props.subscriber ? subscriberTimeline(props.subscriber, props.campaigns) : []
)

function addTag() {
  const sub = props.subscriber
  if (!sub) return
  const clean = tag.value.trim()
  if (!clean || sub.tags.includes(clean)) return
  store.updateSubscriber(sub.id, { tags: [...sub.tags, clean] })
  tag.value = ''
  ui.notifySuccess(t('subscribers.tagAdded', { tag: clean }))
}

function cancelSubscriber() {
  const sub = props.subscriber
  if (!sub) return
  store.setSubscriberStatus(sub.id, 'cancelado')
  ui.notifySuccess(t('subscribers.canceledToast', { name: sub.name }))
}

function reactivateSubscriber() {
  const sub = props.subscriber
  if (!sub) return
  store.setSubscriberStatus(sub.id, 'ativo')
  ui.notifySuccess(t('subscribers.reactivatedToast', { name: sub.name }))
}
</script>
