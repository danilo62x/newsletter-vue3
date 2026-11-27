<template>
  <PageHeader :title="t('settings.title')" :subtitle="t('settings.subtitle')" />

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
      {{ t(`settings.tabs.${tb}`) }}
    </button>
  </div>

  <div v-if="tab === 'profile'" class="surface-card max-w-2xl rounded-2xl border p-5 shadow-theme-sm md:p-6">
    <div class="flex items-center gap-4">
      <Avatar :src="AUTHOR.avatar" :name="name" size="xl" />
      <div class="min-w-0">
        <p class="text-base font-semibold text-heading">{{ name || t('common.guest') }}</p>
        <p class="truncate text-sm text-muted">{{ email }}</p>
      </div>
    </div>

    <div class="mt-6 space-y-4">
      <label class="block">
        <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('auth.name') }}</span>
        <input v-model="name" :class="control" />
      </label>
      <label class="block">
        <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('auth.email') }}</span>
        <input v-model="email" type="email" :class="control" />
      </label>
      <label class="block">
        <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.role') }}</span>
        <input v-model="role" :class="control" />
      </label>
    </div>

    <button
      type="button"
      class="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
      @click="saveProfile"
    >
      <IconBase name="check" :size="16" />
      {{ t('common.save') }}
    </button>
  </div>

  <div v-else-if="tab === 'publication'" class="surface-card max-w-2xl rounded-2xl border p-5 shadow-theme-sm md:p-6">
    <h2 class="text-base font-semibold text-heading">{{ t('settings.publicationTitle') }}</h2>
    <p class="mt-0.5 text-sm text-muted">{{ t('settings.publicationDesc') }}</p>

    <div class="mt-6 space-y-4">
      <label class="block">
        <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.pubName') }}</span>
        <input v-model="pub.name" :class="control" />
      </label>
      <label class="block">
        <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.domain') }}</span>
        <input v-model="pub.domain" :class="control" />
      </label>
      <div class="grid gap-4 sm:grid-cols-2">
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.senderName') }}</span>
          <input v-model="pub.senderName" :class="control" />
        </label>
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.senderEmail') }}</span>
          <input v-model="pub.senderEmail" type="email" :class="control" />
        </label>
      </div>
      <label class="block">
        <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.replyTo') }}</span>
        <input v-model="pub.replyTo" type="email" :class="control" />
      </label>
      <label class="block">
        <span class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.address') }}</span>
        <input v-model="pub.address" :class="control" />
        <span class="mt-1 block text-xs text-muted">{{ t('settings.addressHint') }}</span>
      </label>

      <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
        <div class="min-w-0">
          <p class="text-sm font-medium text-heading">{{ t('settings.doubleOptIn') }}</p>
          <p class="mt-0.5 text-xs text-muted">{{ t('settings.doubleOptInHint') }}</p>
        </div>
        <SwitchToggle v-model="doubleOptIn" />
      </div>
      <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
        <div class="min-w-0">
          <p class="text-sm font-medium text-heading">{{ t('settings.publicArchive') }}</p>
          <p class="mt-0.5 text-xs text-muted">{{ t('settings.publicArchiveHint') }}</p>
        </div>
        <SwitchToggle v-model="showArchive" />
      </div>
    </div>

    <button
      type="button"
      class="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
      @click="savePublication"
    >
      <IconBase name="check" :size="16" />
      {{ t('common.save') }}
    </button>
  </div>

  <div v-else-if="tab === 'plans'" class="max-w-4xl">
    <div class="grid gap-6 lg:grid-cols-3">
      <div v-for="p in PLANS" :key="p.id" class="surface-card rounded-2xl border p-5 shadow-theme-sm md:p-6">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-heading">{{ t(`plans.${p.id}.name`) }}</h2>
          <span
            v-if="p.featured"
            class="rounded-full bg-brand-500 px-2.5 py-0.5 text-[11px] font-semibold text-white"
          >
            {{ t('subscribePage.popular') }}
          </span>
        </div>
        <p class="mt-3 text-title-sm font-bold text-heading">
          {{ p.price === 0 ? t('subscribePage.free') : formatCurrency(p.price, locale) }}
        </p>
        <p class="text-xs text-muted">
          {{ p.period ? t(`subscribePage.period.${p.period}`) : t('settings.noCharge') }}
        </p>
        <div class="mt-5 border-t border-themed pt-4">
          <p class="text-sm text-muted">{{ t('settings.currentSubscribers') }}</p>
          <p class="mt-1 text-lg font-bold text-heading">{{ countByPlan(store.subscribers, p.id) }}</p>
        </div>
      </div>
    </div>

    <div class="surface-card mt-6 rounded-2xl border p-5 shadow-theme-sm md:p-6">
      <h2 class="text-base font-semibold text-heading">{{ t('settings.payoutTitle') }}</h2>
      <p class="mt-0.5 text-sm text-muted">{{ t('settings.payoutDesc') }}</p>
      <div class="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-themed p-4">
        <IconBase name="credit-card" :size="20" class-name="text-brand-500" />
        <span class="min-w-0 flex-1 text-sm text-body">{{ t('settings.payoutAccount') }}</span>
        <span
          class="rounded-full bg-success-50 px-3 py-1 text-xs font-medium text-success-700 dark:bg-success-500/15 dark:text-success-500"
        >
          {{ t('settings.payoutConnected') }}
        </span>
      </div>
    </div>
  </div>

  <div v-else class="surface-card max-w-2xl rounded-2xl border p-5 shadow-theme-sm md:p-6">
    <h2 class="text-base font-semibold text-heading">{{ t('settings.appearanceTitle') }}</h2>

    <div class="mt-5 flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-heading">{{ t('settings.darkMode') }}</p>
        <p class="mt-0.5 text-xs text-muted">{{ t('settings.darkModeHint') }}</p>
      </div>
      <SwitchToggle :model-value="ui.darkMode" @update:model-value="ui.setDarkMode($event)" />
    </div>

    <div class="mt-4">
      <span class="mb-2 block text-sm font-medium text-heading">{{ t('settings.language') }}</span>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="lang in LANGUAGES"
          :key="lang.code"
          type="button"
          :class="`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium transition ${
            locale === lang.code
              ? 'bg-brand-500 text-white'
              : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
          }`"
          @click="setLanguage(lang.code)"
        >
          <span aria-hidden>{{ lang.flag }}</span>
          {{ lang.label }}
        </button>
      </div>
    </div>

    <div class="mt-6 space-y-3 border-t border-themed pt-5">
      <button
        type="button"
        class="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="ui.openCookieBanner()"
      >
        <IconBase name="cookie" :size="16" />
        {{ t('settings.cookiePrefs') }}
      </button>
      <div>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-error-200 px-4 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:border-error-500/40 dark:hover:bg-error-500/10"
          @click="resetData"
        >
          <IconBase name="refresh-cw" :size="16" />
          {{ t('settings.resetData') }}
        </button>
        <p class="mt-1.5 text-xs text-muted">{{ t('settings.resetDataHint') }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import Avatar from '@/components/ui/Avatar.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useNewsletterStore } from '@/stores/newsletter'
import { LANGUAGES, setLanguage } from '@/i18n'
import { PLANS, AUTHOR } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import { countByPlan } from '@/data/query'

const TABS = ['profile', 'publication', 'plans', 'appearance'] as const
type Tab = (typeof TABS)[number]

const TAB_ICON: Record<Tab, string> = {
  profile: 'user',
  publication: 'globe',
  plans: 'crown',
  appearance: 'brush',
}

const { t, locale } = useI18n()
usePageTitle(() => t('appNav.settings'))

const auth = useAuthStore()
const ui = useUiStore()
const store = useNewsletterStore()

const tab = ref<Tab>('profile')
const name = ref(auth.user?.name ?? '')
const email = ref(auth.user?.email ?? '')
const role = ref(auth.user?.role ?? '')
const pub = ref({ ...store.publication })
const doubleOptIn = ref(true)
const showArchive = ref(true)

const control =
  'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted'

function saveProfile() {
  auth.updateProfile({ name: name.value, email: email.value, role: role.value })
  ui.notifySuccess(t('settings.profileSaved'))
}

function savePublication() {
  store.updatePublication({ ...pub.value })
  ui.notifySuccess(t('settings.publicationSaved'))
}

function resetData() {
  store.reset()
  pub.value = { ...store.publication }
  ui.notifySuccess(t('settings.dataReset'))
}
</script>
