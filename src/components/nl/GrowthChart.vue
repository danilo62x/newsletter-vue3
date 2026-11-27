<template>
  <ApexChart v-if="mode === 'net'" type="bar" :height="height" :series="netSeries" :options="netOptions" />
  <ApexChart v-else type="area" :height="height" :series="totalSeriesData" :options="totalOptions" />
</template>

<script setup lang="ts">
/** Série de crescimento da lista — derivada das datas dos assinantes. */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import ApexChart from '@/components/ui/ApexChart.vue'
import { formatCompact } from '@/lib/format'
import type { GrowthPoint } from '@/data/types'

const props = withDefaults(
  defineProps<{
    points: GrowthPoint[]
    /** `total` mostra o tamanho da lista; `net` compara entradas e saídas. */
    mode?: 'total' | 'net'
    height?: number
  }>(),
  { mode: 'total', height: 300 }
)

const { t, locale } = useI18n()

const categories = computed(() => props.points.map((p) => p.label))

const netSeries = computed(() => [
  { name: t('reports.newSubs'), data: props.points.map((p) => p.novos) },
  { name: t('reports.canceledSubs'), data: props.points.map((p) => -p.cancelados) },
])

const netOptions = computed<ApexOptions>(() => ({
  colors: ['#12b76a', '#f04438'],
  chart: { stacked: true },
  xaxis: { categories: categories.value },
  yaxis: { labels: { formatter: (v: number) => String(Math.abs(Math.round(v))) } },
  plotOptions: { bar: { borderRadius: 4, columnWidth: '55%' } },
  tooltip: { y: { formatter: (v: number) => String(Math.abs(Math.round(v))) } },
  legend: { show: true, position: 'top', horizontalAlign: 'right' },
}))

const totalSeriesData = computed(() => [
  { name: t('dashboard.chart.listSize'), data: props.points.map((p) => p.total) },
])

const totalOptions = computed<ApexOptions>(() => ({
  xaxis: { categories: categories.value },
  yaxis: { labels: { formatter: (v: number) => formatCompact(Math.round(v), locale.value) } },
  fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
}))
</script>
