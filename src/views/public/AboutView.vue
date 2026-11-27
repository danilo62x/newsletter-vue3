<template>
  <div class="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
    <header class="max-w-2xl">
      <h1 class="text-title-sm font-bold text-heading">{{ t('about.title') }}</h1>
      <p class="mt-3 text-base text-muted">{{ t('about.subtitle') }}</p>
    </header>

    <!-- Quem escreve -->
    <section class="surface-card mt-10 rounded-2xl border p-6 shadow-theme-sm md:p-8">
      <div class="flex flex-col gap-6 sm:flex-row sm:items-start">
        <Avatar :src="AUTHOR.avatar" :name="AUTHOR.name" size="xl" />
        <div class="min-w-0">
          <h2 class="text-xl font-bold text-heading">{{ AUTHOR.name }}</h2>
          <p class="mt-1 text-sm text-brand-500">{{ t('about.role') }}</p>
          <p class="mt-4 text-sm leading-relaxed text-body">{{ t('about.bio1') }}</p>
          <p class="mt-3 text-sm leading-relaxed text-body">{{ t('about.bio2') }}</p>
          <div class="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
            <span class="inline-flex items-center gap-1.5">
              <IconBase name="send" :size="14" />
              {{ t('about.issuesCount', { count: issues }) }}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <IconBase name="users" :size="14" />
              {{ t('about.readersCount', { count: formatNumber(readers, locale) }) }}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <IconBase name="at-sign" :size="14" />
              {{ store.publication.replyTo }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- Linha do tempo -->
    <section class="mt-12">
      <h2 class="text-lg font-bold text-heading">{{ t('about.timeline') }}</h2>
      <ol class="mt-6 space-y-6 border-l border-themed pl-6">
        <li v-for="item in TIMELINE" :key="item.key" class="relative">
          <span
            class="absolute top-1.5 -left-[31px] flex h-3 w-3 items-center justify-center rounded-full border-2 border-brand-500 bg-[color:var(--tx-body-bg)]"
          />
          <p class="text-xs font-semibold text-brand-500">{{ item.year }}</p>
          <h3 class="mt-1 text-base font-semibold text-heading">{{ t(`about.milestones.${item.key}.title`) }}</h3>
          <p class="mt-1 text-sm text-muted">{{ t(`about.milestones.${item.key}.desc`) }}</p>
        </li>
      </ol>
    </section>

    <!-- FAQ -->
    <section class="mt-12">
      <h2 class="text-lg font-bold text-heading">{{ t('about.faqTitle') }}</h2>
      <div class="mt-5 divide-y divide-[color:var(--tx-border)] overflow-hidden rounded-2xl border border-themed">
        <div v-for="key in FAQ" :key="key">
          <button
            type="button"
            :aria-expanded="open === key"
            class="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-gray-50 dark:hover:bg-white/5"
            @click="open = open === key ? null : key"
          >
            <span class="min-w-0 text-sm font-medium text-heading">{{ t(`about.faq.${key}.q`) }}</span>
            <IconBase
              name="chevron-down"
              :size="18"
              :class-name="`shrink-0 text-muted transition-transform ${open === key ? 'rotate-180' : ''}`"
            />
          </button>
          <p v-if="open === key" class="px-5 pb-5 text-sm leading-relaxed text-muted">{{ t(`about.faq.${key}.a`) }}</p>
        </div>
      </div>
    </section>

    <section class="mt-12 rounded-2xl border border-themed bg-brand-50/60 p-6 dark:bg-brand-500/10">
      <h2 class="text-lg font-bold text-heading">{{ t('about.ctaTitle') }}</h2>
      <p class="mt-1.5 text-sm text-muted">{{ t('about.ctaDesc') }}</p>
      <div class="mt-5">
        <SubscribeBox />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import SubscribeBox from '@/components/nl/SubscribeBox.vue'
import { AUTHOR, TIMELINE } from '@/data/mock'
import { useNewsletterStore } from '@/stores/newsletter'
import { activeSubscribers, publishedCampaigns } from '@/data/query'
import { formatNumber } from '@/lib/format'

const FAQ = ['frequency', 'price', 'cancel', 'privacy', 'archive']

const { t, locale } = useI18n()
usePageTitle(() => t('about.title'))

const store = useNewsletterStore()
const open = ref<string | null>(FAQ[0])

const issues = computed(() => publishedCampaigns(store.campaigns).length)
const readers = computed(() => activeSubscribers(store.subscribers).length)
</script>
