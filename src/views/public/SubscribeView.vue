<template>
  <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
    <header class="mx-auto max-w-2xl text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('subscribePage.title') }}</h1>
      <p class="mt-3 text-sm text-muted">{{ t('subscribePage.subtitle') }}</p>
    </header>

    <!-- Planos -->
    <div class="mt-10 grid gap-6 lg:grid-cols-3">
      <button
        v-for="p in PLANS"
        :key="p.id"
        type="button"
        :aria-pressed="plan === p.id"
        :class="`surface-card relative flex flex-col rounded-2xl border p-6 text-left transition ${
          plan === p.id ? 'border-brand-500 shadow-theme-lg' : 'shadow-theme-sm hover:border-brand-300'
        }`"
        @click="plan = p.id"
      >
        <span
          v-if="p.featured"
          class="absolute -top-3 right-5 rounded-full bg-brand-500 px-3 py-1 text-[11px] font-semibold text-white"
        >
          {{ t('subscribePage.popular') }}
        </span>
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-lg font-bold text-heading">{{ t(`plans.${p.id}.name`) }}</h2>
          <span
            :class="`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
              plan === p.id ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed'
            }`"
          >
            <IconBase v-if="plan === p.id" name="check" :size="12" :stroke-width="3" />
          </span>
        </div>
        <p class="mt-2 text-sm text-muted">{{ t(`plans.${p.id}.desc`) }}</p>
        <p class="mt-5 text-title-sm font-bold text-heading">
          <template v-if="p.price === 0">{{ t('subscribePage.free') }}</template>
          <template v-else>
            {{ formatCurrency(p.price, locale) }}
            <span class="text-sm font-normal text-muted"> /{{ t(`subscribePage.period.${p.period}`) }}</span>
          </template>
        </p>
        <ul class="mt-5 space-y-2">
          <li v-for="f in FEATURES[p.id]" :key="f" class="flex items-start gap-2 text-sm text-body">
            <IconBase name="check" :size="16" class-name="mt-0.5 shrink-0 text-success-500" />
            {{ t(`subscribePage.features.${f}`) }}
          </li>
        </ul>
      </button>
    </div>

    <!-- Preferências -->
    <form
      class="surface-card mt-10 rounded-2xl border p-6 shadow-theme-sm md:p-8"
      novalidate
      @submit.prevent="handleSubmit"
    >
      <div class="grid gap-8 lg:grid-cols-2">
        <div class="min-w-0 space-y-5">
          <h2 class="text-lg font-bold text-heading">{{ t('subscribePage.yourData') }}</h2>
          <label class="block">
            <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('subscribe.nameLabel') }}</span>
            <input v-model="name" :class="control" :placeholder="t('subscribe.namePlaceholder')" />
          </label>
          <label class="block">
            <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('subscribe.emailLabel') }}</span>
            <input
              v-model="email"
              type="email"
              :class="control"
              :placeholder="t('subscribe.placeholder')"
              @input="onEmailInput"
            />
          </label>

          <div>
            <span class="mb-2 block text-sm font-medium text-heading">{{ t('subscribePage.frequency') }}</span>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="f in FREQUENCIES"
                :key="f"
                type="button"
                :class="`inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium transition ${
                  frequency === f
                    ? 'bg-brand-500 text-white'
                    : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
                }`"
                @click="frequency = f"
              >
                {{ t(`subscribePage.frequencies.${f}`) }}
              </button>
            </div>
          </div>
        </div>

        <div class="min-w-0 space-y-5">
          <h2 class="text-lg font-bold text-heading">{{ t('subscribePage.topics') }}</h2>
          <p class="text-sm text-muted">{{ t('subscribePage.topicsHint') }}</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="topic in TOPICS"
              :key="topic"
              type="button"
              :class="`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition ${
                topics.includes(topic)
                  ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
                  : 'border border-themed text-muted hover:text-body'
              }`"
              @click="toggleTopic(topic)"
            >
              <IconBase v-if="topics.includes(topic)" name="check" :size="13" />
              {{ t(`topics.${topic}`) }}
            </button>
          </div>

          <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
            <div class="min-w-0">
              <p class="text-sm font-medium text-heading">{{ t('subscribePage.digestTitle') }}</p>
              <p class="mt-0.5 text-xs text-muted">{{ t('subscribePage.digestDesc') }}</p>
            </div>
            <SwitchToggle v-model="digest" />
          </div>
        </div>
      </div>

      <p
        v-if="state === 'invalido'"
        class="mt-6 flex items-center gap-2 rounded-lg bg-error-50 px-4 py-3 text-sm text-error-600 dark:bg-error-500/15 dark:text-error-500"
      >
        <IconBase name="alert-circle" :size="16" />
        {{ t('subscribe.invalid') }}
      </p>
      <p
        v-if="state === 'duplicado'"
        class="mt-6 flex items-center gap-2 rounded-lg bg-warning-50 px-4 py-3 text-sm text-warning-700 dark:bg-warning-500/15 dark:text-warning-500"
      >
        <IconBase name="info" :size="16" />
        {{ t('subscribe.duplicate') }}
      </p>
      <p
        v-if="state === 'ok'"
        class="mt-6 flex items-center gap-2 rounded-lg bg-success-50 px-4 py-3 text-sm text-success-700 dark:bg-success-500/15 dark:text-success-500"
      >
        <IconBase name="check-circle" :size="16" />
        {{ t('subscribePage.confirmed', { plan: t(`plans.${plan}.name`) }) }}
      </p>

      <div class="mt-8 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">
        <p class="text-xs text-muted">{{ t('subscribePage.legal') }}</p>
        <button
          type="submit"
          class="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-8 text-sm font-semibold text-white transition hover:bg-brand-600 sm:w-auto"
        >
          <IconBase name="send" :size="16" />
          {{ plan === 'gratis' ? t('subscribePage.submitFree') : t('subscribePage.submitPaid') }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import { useNewsletterStore } from '@/stores/newsletter'
import { useUiStore } from '@/stores/ui'
import { PLANS } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import type { Plan } from '@/data/types'

const FEATURES: Record<Plan, string[]> = {
  gratis: ['weekly', 'archive', 'reply'],
  mensal: ['everything', 'extra', 'earlyAccess', 'community'],
  anual: ['everything', 'extra', 'earlyAccess', 'community', 'discount'],
}

const TOPICS = ['escrita', 'metricas', 'dinheiro', 'tecnico', 'bastidores']
const FREQUENCIES = ['toda', 'resumo', 'mensal'] as const

const { t, locale } = useI18n()
usePageTitle(() => t('subscribePage.title'))

const store = useNewsletterStore()
const ui = useUiStore()

const plan = ref<Plan>('mensal')
const email = ref('')
const name = ref('')
const frequency = ref<(typeof FREQUENCIES)[number]>('toda')
const topics = ref<string[]>(['escrita', 'metricas'])
const digest = ref(true)
const state = ref<'idle' | 'ok' | 'duplicado' | 'invalido'>('idle')

const control =
  'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body placeholder:text-muted'

function toggleTopic(topic: string) {
  topics.value = topics.value.includes(topic)
    ? topics.value.filter((x) => x !== topic)
    : [...topics.value, topic]
}

function onEmailInput() {
  if (state.value !== 'idle') state.value = 'idle'
}

function handleSubmit() {
  const result = store.subscribe(email.value, name.value, plan.value)
  state.value = result
  if (result === 'ok') {
    ui.notifySuccess(t('subscribe.success', { email: email.value }))
    email.value = ''
    name.value = ''
  }
}
</script>
