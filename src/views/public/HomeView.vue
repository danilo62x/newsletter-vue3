<template>
  <!-- Hero -->
  <section class="relative overflow-hidden bg-gradient-to-br from-brand-600 via-brand-500 to-brand-700">
    <div class="absolute inset-0 -z-0 opacity-30">
      <div class="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white/20 blur-3xl" />
      <div class="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-brand-900/40 blur-3xl" />
    </div>
    <div class="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28 lg:px-8">
      <div class="max-w-2xl">
        <span class="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white">
          <IconBase name="send" :size="14" />
          {{ t('home.hero.badge', { count: issues.length }) }}
        </span>
        <h1 class="mt-5 text-3xl leading-tight font-bold text-white sm:text-title-md lg:text-title-lg">
          {{ t('home.hero.title') }}
        </h1>
        <p class="mt-5 max-w-xl text-base text-white/85 sm:text-lg">{{ t('home.hero.subtitle') }}</p>

        <div class="mt-8 max-w-xl">
          <SubscribeBox variant="hero" />
        </div>

        <div class="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-white/85">
          <span class="inline-flex items-center gap-2">
            <IconBase name="users" :size="16" />
            {{ t('home.hero.readers', { count: active }) }}
          </span>
          <span class="inline-flex items-center gap-2">
            <IconBase name="mail-open" :size="16" />
            {{ t('home.hero.openRate', { rate: formatRate(openRate, locale, 0) }) }}
          </span>
          <span class="inline-flex items-center gap-2">
            <IconBase name="x-circle" :size="16" />
            {{ t('home.hero.noSpam') }}
          </span>
        </div>
      </div>
    </div>
  </section>

  <!-- Última edição -->
  <section v-if="latest" class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div class="min-w-0">
        <p class="text-xs font-semibold tracking-wider text-brand-500 uppercase">{{ t('home.latest.eyebrow') }}</p>
        <h2 class="mt-1 text-2xl font-bold text-heading">{{ t('home.latest.title') }}</h2>
      </div>
      <RouterLink to="/edicoes" class="inline-flex items-center gap-1.5 text-sm font-medium text-brand-500">
        {{ t('home.latest.all') }}
        <IconBase name="arrow-right" :size="16" />
      </RouterLink>
    </div>
    <IssueCard :campaign="latest" variant="feature" />
  </section>

  <!-- O que você recebe -->
  <section class="surface-card border-y border-themed">
    <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="mx-auto max-w-2xl text-center">
        <p class="text-xs font-semibold tracking-wider text-brand-500 uppercase">{{ t('home.benefits.eyebrow') }}</p>
        <h2 class="mt-1 text-2xl font-bold text-heading sm:text-title-sm">{{ t('home.benefits.title') }}</h2>
        <p class="mt-3 text-sm text-muted">{{ t('home.benefits.subtitle') }}</p>
      </div>
      <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="b in BENEFITS" :key="b.key" class="rounded-2xl border border-themed p-5">
          <span
            class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15"
          >
            <IconBase :name="b.icon" :size="20" />
          </span>
          <h3 class="mt-4 text-base font-semibold text-heading">{{ t(`home.benefits.${b.key}.title`) }}</h3>
          <p class="mt-1.5 text-sm text-muted">{{ t(`home.benefits.${b.key}.desc`) }}</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Edições recentes -->
  <section v-if="recent.length > 0" class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div class="min-w-0">
        <p class="text-xs font-semibold tracking-wider text-brand-500 uppercase">{{ t('home.recent.eyebrow') }}</p>
        <h2 class="mt-1 text-2xl font-bold text-heading">{{ t('home.recent.title') }}</h2>
      </div>
      <RouterLink to="/edicoes" class="inline-flex items-center gap-1.5 text-sm font-medium text-brand-500">
        {{ t('home.recent.all') }}
        <IconBase name="arrow-right" :size="16" />
      </RouterLink>
    </div>
    <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <IssueCard v-for="c in recent" :key="c.id" :campaign="c" />
    </div>
  </section>

  <!-- Números da lista -->
  <section class="surface-card border-y border-themed">
    <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="item in numbers" :key="item.label" class="text-center">
          <p class="text-title-sm font-bold text-brand-500">{{ item.value }}</p>
          <p class="mt-1 text-sm text-muted">{{ item.label }}</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Depoimentos -->
  <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-2xl text-center">
      <p class="text-xs font-semibold tracking-wider text-brand-500 uppercase">
        {{ t('home.testimonials.eyebrow') }}
      </p>
      <h2 class="mt-1 text-2xl font-bold text-heading sm:text-title-sm">{{ t('home.testimonials.title') }}</h2>
    </div>
    <div class="mt-10 grid gap-6 lg:grid-cols-3">
      <figure v-for="item in TESTIMONIALS" :key="item.id" class="surface-card rounded-2xl border p-6 shadow-theme-sm">
        <IconBase name="quote" :size="22" class-name="text-brand-300" />
        <blockquote class="mt-3 text-sm leading-relaxed text-body">
          {{ t(`home.testimonials.${item.key}.text`) }}
        </blockquote>
        <figcaption class="mt-5 flex items-center gap-3">
          <Avatar :src="item.avatar" :name="item.name" size="sm" />
          <span class="min-w-0">
            <span class="block truncate text-sm font-semibold text-heading">{{ item.name }}</span>
            <span class="block truncate text-xs text-muted">{{ t(`home.testimonials.${item.key}.role`) }}</span>
          </span>
        </figcaption>
      </figure>
    </div>
  </section>

  <!-- Chamada final -->
  <section class="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
    <div class="rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 px-6 py-12 text-center md:px-12">
      <h2 class="text-2xl font-bold text-white sm:text-title-sm">{{ t('home.cta.title') }}</h2>
      <p class="mx-auto mt-3 max-w-xl text-sm text-white/85">{{ t('home.cta.subtitle') }}</p>
      <div class="mx-auto mt-8 max-w-lg">
        <SubscribeBox variant="hero" />
      </div>
      <RouterLink to="/assinar" class="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-white underline">
        {{ t('home.cta.plans') }}
        <IconBase name="arrow-right" :size="16" />
      </RouterLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import SubscribeBox from '@/components/nl/SubscribeBox.vue'
import IssueCard from '@/components/nl/IssueCard.vue'
import { useNewsletterStore } from '@/stores/newsletter'
import { AUTHOR, TESTIMONIALS } from '@/data/mock'
import { activeSubscribers, averageOpenRate, formatRate, publishedCampaigns } from '@/data/query'
import { formatNumber } from '@/lib/format'

const BENEFITS = [
  { key: 'weekly', icon: 'calendar' },
  { key: 'depth', icon: 'file-text' },
  { key: 'numbers', icon: 'bar-chart' },
  { key: 'noise', icon: 'shield-check' },
]

const { t, locale } = useI18n()
usePageTitle()

const store = useNewsletterStore()

const issues = computed(() => publishedCampaigns(store.campaigns))
const latest = computed(() => issues.value[0])
const recent = computed(() => issues.value.slice(1, 7))

const active = computed(() => activeSubscribers(store.subscribers).length)
const openRate = computed(() => averageOpenRate(store.campaigns))

const numbers = computed(() => [
  { value: formatNumber(active.value, locale.value), label: t('home.numbers.readers') },
  { value: String(issues.value.length), label: t('home.numbers.issues') },
  { value: formatRate(openRate.value, locale.value, 0), label: t('home.numbers.openRate') },
  { value: String(new Date().getFullYear() - AUTHOR.since), label: t('home.numbers.years') },
])
</script>
