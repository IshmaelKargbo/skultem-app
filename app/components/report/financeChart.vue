<script setup lang="ts">
import type { ApexOptions } from 'apexcharts'
// One chart in the Reports section, with its loading and empty states. type/options/series go straight to
// ApexCharts; money values are formatted in tooltips and labels by the caller's options.
const { title, subtitle, type = 'bar', options = {}, series = [], loading = false, empty = false, height = 340, emptyText } = defineProps<{
  title: string
  subtitle?: string
  type?: 'bar' | 'line' | 'area' | 'donut'
  options?: ApexOptions
  series?: any[]
  loading?: boolean
  empty?: boolean
  height?: number
  emptyText?: string
}>()

const ApexChart = defineAsyncComponent(() => import('vue3-apexcharts'))

const merged = computed<ApexOptions>(() => ({
  grid: { borderColor: 'var(--app-border)', strokeDashArray: 4 },
  dataLabels: { enabled: false },
  legend: { position: 'bottom' },
  ...options,
  chart: { toolbar: { show: false }, fontFamily: 'inherit', background: 'transparent', ...(options.chart || {}) }
}))
</script>

<template>
  <UCard>
    <template #header>
      <div>
        <p class="font-semibold text-highlighted">{{ title }}</p>
        <p v-if="subtitle" class="text-xs text-muted">{{ subtitle }}</p>
      </div>
    </template>
    <USkeleton v-if="loading" class="w-full rounded-lg" :style="{ height: `${height}px` }" />
    <div v-else-if="empty" class="flex flex-col items-center justify-center text-center" :style="{ height: `${height}px` }">
      <UIcon name="i-lucide-bar-chart-3" class="text-4xl text-muted" />
      <p class="mt-2 text-sm text-muted">{{ emptyText || 'Nothing recorded for this period yet.' }}</p>
    </div>
    <ClientOnly v-else>
      <ChartScroll>
        <ApexChart :type="type" :height="height" :options="merged" :series="series" />
      </ChartScroll>
    </ClientOnly>
  </UCard>
</template>
