<template>
  <div v-if="!isReady" class="skeleton-loader">
    Loading Attendance Stats...
  </div>
  <ChartScroll v-else>
    <ApexChart type="area" height="350" :options="chartOptions" :series="chartSeries" />
  </ChartScroll>
</template>

<script setup lang="ts">
import type { ApexOptions } from 'apexcharts'
const store = useDashboardStore()
const ApexChart = defineAsyncComponent(() => import('vue3-apexcharts'))

const isReady = ref(false)
const weeklyStats = ref<{ day: string; rate: number }[]>([])
const chartSeries = computed(() => [
  {
    name: 'Rate',
    data: weeklyStats.value.map(d => d.rate)
  }
])

// Chart options
const chartOptions = computed<ApexOptions>(() => ({
  chart: {
    id: 'weekly-attendance',
    toolbar: { show: false },
    zoom: { enabled: false }
  },
  colors: ['#10B981'],
  stroke: { curve: 'smooth', width: 4 },
  markers: { size: 5, hover: { size: 7 } },
  // Numbers on every point pile up on a phone; the tooltip shows them instead.
  dataLabels: { enabled: false },
  title: { text: 'Weekly Attendance Rate', align: 'left', style: { fontWeight: '600' } },
  xaxis: spacedXAxis(weeklyStats.value.map(d => d.day)),
  yaxis: {
    min: 0,
    max: 100,
    tickAmount: 4,
    title: { text: 'Rate', style: { color: '#6B7280' } },
    labels: { formatter: (val: number) => `${val}%` }
  },
  grid: { show: true, borderColor: '#F3F4F6' },
  tooltip: { y: { formatter: (val: number) => `${val}%` } }
}))

onMounted(async () => {
  const res = await store.fetchAdminWeekly()
  if (res == null) return
  weeklyStats.value = res
  isReady.value = true
})
</script>

<style scoped>
.skeleton-loader {
  height: 350px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  font-weight: 500;
  background: #f3f4f6;
  border-radius: 0.5rem;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {

  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.4;
  }
}
</style>