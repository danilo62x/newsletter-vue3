<template>
  <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.subtitle')">
    <template #action>
      <RouterLink
        to="/app/campanhas/nova"
        class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="plus" :size="16" />
        {{ t('campaigns.new') }}
      </RouterLink>
    </template>
  </PageHeader>

  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <KpiCard
      :title="t('dashboard.kpi.subscribers')"
      :value="formatNumber(active, locale)"
      icon="users"
      accent="brand"
      :hint="t('dashboard.kpi.subscribersHint', { total: store.subscribers.length })"
    />
    <KpiCard
      :title="t('dashboard.kpi.growth')"
      :value="`${net >= 0 ? '+' : ''}${formatNumber(net, locale)}`"
      icon="trending-up"
      :accent="net >= 0 ? 'success' : 'error'"
      :trend="net >= 0 ? 'up' : 'down'"
      :trend-value="t('dashboard.kpi.thisMonth')"
      :hint="t('dashboard.kpi.growthHint', { joined, canceled })"
    />
    <KpiCard
      :title="t('metrics.openRate')"
      :value="formatRate(openRate, locale)"
      icon="mail-open"
      accent="info"
      :hint="t('dashboard.kpi.averageHint')"
    />
    <KpiCard
      :title="t('dashboard.kpi.revenue')"
      :value="formatCurrency(revenue, locale)"
      icon="dollar"
      accent="warning"
      :hint="t('dashboard.kpi.revenueHint')"
    />
  </div>

  <div class="mt-6 grid gap-6 xl:grid-cols-3">
    <div class="surface-card rounded-2xl border border-themed p-5 shadow-theme-sm md:p-6 xl:col-span-2">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0">
          <h2 class="text-base font-semibold text-heading">{{ t('dashboard.chart.title') }}</h2>
          <p class="mt-0.5 text-xs text-muted">{{ t('dashboard.chart.subtitle') }}</p>
        </div>
        <span class="text-xs text-muted">{{ t('dashboard.chart.lastMonths', { count: 12 }) }}</span>
      </div>
      <div class="mt-4">
        <GrowthChart :points="growth" mode="total" />
      </div>
    </div>

    <div class="surface-card rounded-2xl border border-themed p-5 shadow-theme-sm md:p-6">
      <h2 class="text-base font-semibold text-heading">{{ t('dashboard.upcoming.title') }}</h2>
      <p v-if="upcoming.length === 0" class="mt-6 text-sm text-muted">{{ t('dashboard.upcoming.empty') }}</p>
      <ul v-else class="mt-4 space-y-3">
        <li v-for="c in upcoming" :key="c.id">
          <RouterLink
            :to="`/app/campanhas/${c.id}`"
            class="block rounded-xl border border-themed p-3 transition hover:border-brand-300"
          >
            <div class="flex items-start justify-between gap-2">
              <p class="min-w-0 flex-1 truncate text-sm font-medium text-heading">{{ c.title }}</p>
              <CampaignPill :campaign="c" />
            </div>
            <p class="mt-1 text-xs text-muted">{{ c.scheduledAt ? formatDate(c.scheduledAt, locale) : '—' }}</p>
          </RouterLink>
        </li>
      </ul>

      <div class="mt-6 border-t border-themed pt-5">
        <h3 class="text-sm font-semibold text-heading">{{ t('dashboard.clickRate') }}</h3>
        <div class="mt-2">
          <RateCell :value="clickRate" bar :max="0.4" :label="t('dashboard.kpi.averageHint')" />
        </div>
      </div>
    </div>
  </div>

  <div class="mt-6 grid gap-6 xl:grid-cols-3">
    <div class="surface-card rounded-2xl border border-themed p-5 shadow-theme-sm md:p-6 xl:col-span-2">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-base font-semibold text-heading">{{ t('dashboard.latest.title') }}</h2>
        <RouterLink to="/app/campanhas" class="text-xs font-medium text-brand-500">
          {{ t('common.viewAll') }}
        </RouterLink>
      </div>

      <EmptyState
        v-if="latest.length === 0"
        icon="send"
        :title="t('dashboard.latest.emptyTitle')"
        :description="t('dashboard.latest.emptyDesc')"
      />
      <div v-else class="mt-4 overflow-x-auto">
        <table class="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr class="border-b border-themed">
              <th class="py-2.5 pr-4 font-medium text-muted">{{ t('campaigns.campaign') }}</th>
              <th class="px-4 py-2.5 font-medium text-muted">{{ t('campaigns.sentAt') }}</th>
              <th class="px-4 py-2.5 font-medium text-muted">{{ t('metrics.openRate') }}</th>
              <th class="py-2.5 pl-4 font-medium text-muted">{{ t('metrics.clickRate') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in latest" :key="c.id" class="border-b border-themed last:border-0">
              <td class="py-3 pr-4">
                <RouterLink
                  :to="`/app/campanhas/${c.id}`"
                  class="block max-w-[220px] truncate font-medium text-heading hover:text-brand-500"
                >
                  {{ c.title }}
                </RouterLink>
                <p class="text-xs text-muted">{{ t('campaigns.sentCount', { count: c.sent }) }}</p>
              </td>
              <td class="px-4 py-3 text-body">{{ c.sentAt ? formatDate(c.sentAt, locale) : '—' }}</td>
              <td class="px-4 py-3">
                <RateCell :value="rates(c).openRate" bar :max="0.8" tone="success" />
              </td>
              <td class="py-3 pl-4">
                <RateCell :value="rates(c).clickRate" bar :max="0.4" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="surface-card rounded-2xl border border-themed p-5 shadow-theme-sm md:p-6">
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-base font-semibold text-heading">{{ t('dashboard.churn.title') }}</h2>
        <RouterLink to="/app/assinantes" class="text-xs font-medium text-brand-500">
          {{ t('common.viewAll') }}
        </RouterLink>
      </div>
      <p class="mt-0.5 text-xs text-muted">{{ t('dashboard.churn.subtitle') }}</p>

      <p v-if="churn.length === 0" class="mt-6 text-sm text-muted">{{ t('dashboard.churn.empty') }}</p>
      <ul v-else class="mt-4 space-y-3">
        <li v-for="s in churn" :key="s.id" class="flex items-center gap-3">
          <Avatar :src="s.avatar" :name="s.name" size="sm" />
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-heading">{{ s.name }}</p>
            <p class="truncate text-xs text-muted">{{ s.email }}</p>
          </div>
          <span class="shrink-0 text-xs text-muted">{{ s.canceledAt ? formatDate(s.canceledAt, locale) : '' }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import KpiCard from '@/components/nl/KpiCard.vue'
import GrowthChart from '@/components/nl/GrowthChart.vue'
import RateCell from '@/components/nl/RateCell.vue'
import CampaignPill from '@/components/nl/CampaignPill.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useNewsletterStore } from '@/stores/newsletter'
import {
  activeSubscribers,
  averageClickRate,
  averageOpenRate,
  canceledThisMonth,
  formatRate,
  growthSeries,
  joinedThisMonth,
  monthlyRevenue,
  netGrowthThisMonth,
  publishedCampaigns,
  rates,
  recentCancellations,
  scheduledCampaigns,
} from '@/data/query'
import { formatCurrency, formatDate, formatNumber } from '@/lib/format'

const { t, locale } = useI18n()
usePageTitle(() => t('appNav.dashboard'))

const store = useNewsletterStore()

const active = computed(() => activeSubscribers(store.subscribers).length)
const net = computed(() => netGrowthThisMonth(store.subscribers))
const joined = computed(() => joinedThisMonth(store.subscribers))
const canceled = computed(() => canceledThisMonth(store.subscribers))
const openRate = computed(() => averageOpenRate(store.campaigns))
const clickRate = computed(() => averageClickRate(store.campaigns))
const revenue = computed(() => monthlyRevenue(store.subscribers))

const growth = computed(() => growthSeries(store.subscribers, 12, locale.value))
const latest = computed(() => publishedCampaigns(store.campaigns).slice(0, 5))
const upcoming = computed(() => scheduledCampaigns(store.campaigns).slice(0, 3))
const churn = computed(() => recentCancellations(store.subscribers, 5))
</script>
