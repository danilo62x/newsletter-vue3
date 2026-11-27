<template>
  <PageHeader :title="t('reports.title')" :subtitle="t('reports.subtitle')" />

  <div v-if="sentCount === 0" class="surface-card rounded-2xl border">
    <EmptyState icon="bar-chart" :title="t('reports.emptyTitle')" :description="t('reports.emptyDesc')" />
  </div>

  <template v-else>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        :title="t('reports.sentCampaigns')"
        :value="sentCount"
        icon="send"
        accent="brand"
        :hint="t('reports.sentHint')"
      />
      <KpiCard
        :title="t('metrics.openRate')"
        :value="formatRate(openRate, locale)"
        icon="mail-open"
        accent="success"
        :hint="t('reports.weighted')"
      />
      <KpiCard
        :title="t('metrics.clickRate')"
        :value="formatRate(clickRate, locale)"
        icon="mouse-pointer"
        accent="info"
        :hint="t('reports.weighted')"
      />
      <KpiCard
        :title="t('metrics.unsubRate')"
        :value="formatRate(unsubRate, locale)"
        icon="user-minus"
        accent="error"
        :hint="t('reports.weighted')"
      />
    </div>

    <!-- Abertura e cliques por campanha -->
    <div class="surface-card mt-6 rounded-2xl border p-5 shadow-theme-sm md:p-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0">
          <h2 class="text-base font-semibold text-heading">{{ t('reports.byCampaign') }}</h2>
          <p class="mt-0.5 text-xs text-muted">{{ t('reports.byCampaignHint') }}</p>
        </div>
      </div>
      <div class="mt-4">
        <ApexChart type="bar" :height="340" :series="campaignSeries" :options="campaignOptions" />
      </div>
    </div>

    <div class="mt-6 grid gap-6 xl:grid-cols-2">
      <!-- Cliques por link -->
      <div class="surface-card min-w-0 rounded-2xl border p-5 shadow-theme-sm md:p-6">
        <h2 class="text-base font-semibold text-heading">{{ t('reports.byLink') }}</h2>
        <p class="mt-0.5 text-xs text-muted">{{ t('reports.byLinkHint') }}</p>

        <p v-if="links.length === 0" class="mt-6 text-sm text-muted">{{ t('reports.noLinks') }}</p>
        <ul v-else class="mt-4 space-y-3">
          <li v-for="link in links" :key="link.url" class="min-w-0">
            <div class="flex items-baseline justify-between gap-3">
              <span class="min-w-0 truncate text-sm font-medium text-heading">{{ link.label }}</span>
              <span class="shrink-0 text-sm font-semibold text-brand-500">
                {{ formatNumber(link.clicks, locale) }}
              </span>
            </div>
            <p class="truncate text-xs text-muted">{{ link.url }}</p>
            <div class="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
              <div class="h-full rounded-full bg-brand-500" :style="{ width: `${(link.clicks / maxLink) * 100}%` }" />
            </div>
          </li>
        </ul>
      </div>

      <!-- Melhores horários -->
      <div class="surface-card min-w-0 rounded-2xl border p-5 shadow-theme-sm md:p-6">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="min-w-0">
            <h2 class="text-base font-semibold text-heading">{{ t('reports.bestHours') }}</h2>
            <p class="mt-0.5 text-xs text-muted">{{ t('reports.bestHoursHint') }}</p>
          </div>
          <span
            v-if="bestHour"
            class="inline-flex items-center gap-1.5 rounded-full bg-success-50 px-3 py-1 text-xs font-medium text-success-700 dark:bg-success-500/15 dark:text-success-500"
          >
            <IconBase name="clock" :size="12" />
            {{
              t('reports.bestHourBadge', {
                hour: `${String(bestHour.hour).padStart(2, '0')}:00`,
                rate: formatRate(bestHour.openRate, locale, 0),
              })
            }}
          </span>
        </div>
        <div class="mt-4">
          <ApexChart type="bar" :height="260" :series="hourSeries" :options="hourOptions" />
        </div>
      </div>
    </div>

    <!-- Crescimento vs cancelamento -->
    <div class="surface-card mt-6 rounded-2xl border p-5 shadow-theme-sm md:p-6">
      <h2 class="text-base font-semibold text-heading">{{ t('reports.growthVsChurn') }}</h2>
      <p class="mt-0.5 text-xs text-muted">{{ t('reports.growthVsChurnHint') }}</p>
      <div class="mt-4">
        <GrowthChart :points="growth" mode="net" :height="320" />
      </div>
    </div>

    <!-- Teste A/B -->
    <div class="surface-card mt-6 rounded-2xl border p-5 shadow-theme-sm md:p-6">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0">
          <h2 class="text-base font-semibold text-heading">{{ t('reports.abTitle') }}</h2>
          <p class="mt-0.5 text-xs text-muted">{{ t('reports.abHint') }}</p>
        </div>
        <select
          v-if="abList.length > 1"
          :value="abIndex"
          class="focus-ring rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
          :aria-label="t('reports.abTitle')"
          @change="abIndex = Number(($event.target as HTMLSelectElement).value)"
        >
          <option v-for="(c, i) in abList" :key="c.id" :value="i">{{ c.title }}</option>
        </select>
      </div>
      <AbTestCompare v-if="abList[abIndex]" :campaign="abList[abIndex]" bare />
      <p v-else class="rounded-xl border border-dashed border-themed px-4 py-6 text-center text-sm text-muted">
        {{ t('reports.noAb') }}
      </p>
    </div>

    <!-- Tabela completa -->
    <div class="surface-card mt-6 overflow-hidden rounded-2xl border">
      <div class="border-b border-themed px-5 py-4">
        <h2 class="text-base font-semibold text-heading">{{ t('reports.tableTitle') }}</h2>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[820px] text-left text-sm">
          <thead>
            <tr class="border-b border-themed">
              <th class="px-5 py-3 font-medium text-muted">{{ t('campaigns.campaign') }}</th>
              <th class="px-5 py-3 font-medium text-muted">{{ t('campaigns.sentAt') }}</th>
              <th class="px-5 py-3 font-medium text-muted">{{ t('metrics.sent') }}</th>
              <th class="px-5 py-3 font-medium text-muted">{{ t('metrics.openRate') }}</th>
              <th class="px-5 py-3 font-medium text-muted">{{ t('metrics.clickRate') }}</th>
              <th class="px-5 py-3 font-medium text-muted">{{ t('metrics.ctor') }}</th>
              <th class="px-5 py-3 font-medium text-muted">{{ t('metrics.bounceRate') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in performance"
              :key="row.campaign.id"
              class="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5"
            >
              <td class="px-5 py-3">
                <RouterLink
                  :to="`/app/campanhas/${row.campaign.id}`"
                  class="block max-w-[240px] truncate font-medium text-heading hover:text-brand-500"
                >
                  {{ row.campaign.title }}
                </RouterLink>
              </td>
              <td class="px-5 py-3 text-body">
                {{ row.campaign.sentAt ? formatDate(row.campaign.sentAt, locale) : '—' }}
              </td>
              <td class="px-5 py-3 text-body">{{ formatNumber(row.campaign.sent, locale) }}</td>
              <td class="px-5 py-3"><RateCell :value="row.rates.openRate" /></td>
              <td class="px-5 py-3"><RateCell :value="row.rates.clickRate" /></td>
              <td class="px-5 py-3"><RateCell :value="row.rates.ctor" /></td>
              <td class="px-5 py-3"><RateCell :value="row.rates.bounceRate" /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </template>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import KpiCard from '@/components/nl/KpiCard.vue'
import RateCell from '@/components/nl/RateCell.vue'
import GrowthChart from '@/components/nl/GrowthChart.vue'
import AbTestCompare from '@/components/nl/AbTestCompare.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useNewsletterStore } from '@/stores/newsletter'
import {
  abCampaigns,
  averageClickRate,
  averageOpenRate,
  averageUnsubRate,
  bestHours,
  campaignPerformance,
  formatRate,
  growthSeries,
  linkClicks,
  publishedCampaigns,
} from '@/data/query'
import { formatDate, formatNumber } from '@/lib/format'

const { t, locale } = useI18n()
usePageTitle(() => t('appNav.reports'))

const store = useNewsletterStore()

const abIndex = ref(0)

const performance = computed(() => campaignPerformance(store.campaigns))
const links = computed(() => linkClicks(store.campaigns))
const hours = computed(() => bestHours(store.campaigns))
const growth = computed(() => growthSeries(store.subscribers, 12, locale.value))
const abList = computed(() => abCampaigns(store.campaigns))

const sentCount = computed(() => publishedCampaigns(store.campaigns).length)
const openRate = computed(() => averageOpenRate(store.campaigns))
const clickRate = computed(() => averageClickRate(store.campaigns))
const unsubRate = computed(() => averageUnsubRate(store.campaigns))

const chartCampaigns = computed(() => performance.value.slice(0, 10).reverse())
const bestHour = computed(() =>
  hours.value.length ? [...hours.value].sort((a, b) => b.openRate - a.openRate)[0] : null
)
const maxLink = computed(() => links.value[0]?.clicks || 1)

const campaignSeries = computed(() => [
  {
    name: t('metrics.openRate'),
    data: chartCampaigns.value.map((p) => Number(((p.rates.openRate ?? 0) * 100).toFixed(1))),
  },
  {
    name: t('metrics.clickRate'),
    data: chartCampaigns.value.map((p) => Number(((p.rates.clickRate ?? 0) * 100).toFixed(1))),
  },
])

const campaignOptions = computed<ApexOptions>(() => ({
  colors: ['#12b76a', '#465fff'],
  xaxis: {
    categories: chartCampaigns.value.map((p) =>
      p.campaign.title.length > 22 ? `${p.campaign.title.slice(0, 22)}…` : p.campaign.title
    ),
    labels: { rotate: -35, trim: true },
  },
  yaxis: { labels: { formatter: (v: number) => `${Math.round(v)}%` } },
  plotOptions: { bar: { borderRadius: 4, columnWidth: '60%' } },
  legend: { show: true, position: 'top', horizontalAlign: 'right' },
  tooltip: { y: { formatter: (v: number) => `${v}%` } },
}))

const hourSeries = computed(() => [
  { name: t('metrics.openRate'), data: hours.value.map((h) => Number((h.openRate * 100).toFixed(1))) },
])

const hourOptions = computed<ApexOptions>(() => ({
  colors: ['#f79009'],
  xaxis: { categories: hours.value.map((h) => `${String(h.hour).padStart(2, '0')}h`) },
  yaxis: { labels: { formatter: (v: number) => `${Math.round(v)}%` } },
  plotOptions: { bar: { borderRadius: 4, columnWidth: '50%' } },
  tooltip: { y: { formatter: (v: number) => `${v}%` } },
}))
</script>
