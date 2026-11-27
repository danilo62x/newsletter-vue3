<template>
  <div
    v-if="state === 'ok'"
    :class="`flex items-start gap-3 rounded-xl border p-4 ${
      variant === 'hero'
        ? 'border-white/30 bg-white/10 text-white'
        : 'border-success-200 bg-success-50 dark:border-success-500/30 dark:bg-success-500/10'
    }`"
  >
    <IconBase
      name="check-circle"
      :size="20"
      :class-name="variant === 'hero' ? 'mt-0.5 text-white' : 'mt-0.5 text-success-600'"
    />
    <div class="min-w-0">
      <p :class="`text-sm font-semibold ${variant === 'hero' ? 'text-white' : 'text-heading'}`">
        {{ t('subscribe.doneTitle') }}
      </p>
      <p :class="`mt-0.5 text-xs ${variant === 'hero' ? 'text-white/80' : 'text-muted'}`">
        {{ t('subscribe.doneDesc') }}
      </p>
      <button
        type="button"
        :class="`mt-2 text-xs font-medium underline ${variant === 'hero' ? 'text-white' : 'text-brand-500'}`"
        @click="state = 'idle'"
      >
        {{ t('subscribe.another') }}
      </button>
    </div>
  </div>

  <form v-else class="w-full" novalidate @submit.prevent="handleSubmit">
    <div class="flex w-full flex-col gap-2 sm:flex-row">
      <label for="subscribe-email" class="sr-only">{{ t('subscribe.emailLabel') }}</label>
      <input
        id="subscribe-email"
        v-model="email"
        type="email"
        :placeholder="t('subscribe.placeholder')"
        :class="`${inputClass} min-w-0 flex-1`"
        @input="onInput"
      />
      <button type="submit" :class="buttonClass">
        <IconBase name="send" :size="16" />
        {{ t('subscribe.cta') }}
      </button>
    </div>

    <p
      v-if="state === 'invalido'"
      :class="`mt-2 flex items-center gap-1.5 text-xs ${variant === 'hero' ? 'text-white' : 'text-error-500'}`"
    >
      <IconBase name="alert-circle" :size="14" />
      {{ t('subscribe.invalid') }}
    </p>
    <p
      v-else-if="state === 'duplicado'"
      :class="`mt-2 flex items-center gap-1.5 text-xs ${variant === 'hero' ? 'text-white' : 'text-warning-600'}`"
    >
      <IconBase name="info" :size="14" />
      {{ t('subscribe.duplicate') }}
    </p>
    <p v-else-if="state === 'idle'" :class="`mt-2 text-xs ${variant === 'hero' ? 'text-white/70' : 'text-muted'}`">
      {{ t('subscribe.hint') }}
    </p>
  </form>
</template>

<script setup lang="ts">
/**
 * Caixa de assinatura pública de verdade: valida o e-mail, grava no store e
 * avisa quando o endereço já está na lista.
 */
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { useNewsletterStore } from '@/stores/newsletter'
import { useUiStore } from '@/stores/ui'
import type { Plan } from '@/data/types'

type State = 'idle' | 'ok' | 'duplicado' | 'invalido'

const props = withDefaults(
  defineProps<{
    /** `hero` fica sobre fundo colorido; `card` e `inline` seguem o tema. */
    variant?: 'hero' | 'card' | 'inline'
    plan?: Plan
  }>(),
  { variant: 'card', plan: 'gratis' }
)

const { t } = useI18n()
const store = useNewsletterStore()
const ui = useUiStore()

const email = ref('')
const state = ref<State>('idle')

function onInput() {
  if (state.value !== 'idle') state.value = 'idle'
}

function handleSubmit() {
  const result = store.subscribe(email.value, undefined, props.plan)
  if (result === 'ok') {
    state.value = 'ok'
    ui.notifySuccess(t('subscribe.success', { email: email.value }))
    email.value = ''
    return
  }
  state.value = result
}

const inputClass = computed(() =>
  props.variant === 'hero'
    ? 'h-12 w-full rounded-lg border border-white/30 bg-white/15 px-4 text-sm text-white placeholder:text-white/70 focus:outline-none'
    : 'h-12 w-full rounded-lg border border-themed bg-transparent px-4 text-sm text-body placeholder:text-muted focus-ring'
)

const buttonClass = computed(() =>
  props.variant === 'hero'
    ? 'flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-brand-600 transition hover:bg-brand-50'
    : 'flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-semibold text-white transition hover:bg-brand-600'
)
</script>
