<template>
  <ReportFinanceChart :title="title || 'Fee Collection by Class'" subtitle="Collected and still owed this year, most owed first"
    :loading="!data" :empty="!data?.byClass.length" empty-text="No fees have been charged this year."
    :series="series" :options="options" :height="Math.max(300, (data?.byClass.length ?? 0) * 34 + 80)" />
</template>

<script setup lang="ts">
// This year's school fees per class (class + section + stream), net of discounts - the same rows as the
// Reports section and the accountant's class list.
const { title } = defineProps<{ title?: string }>()
const { format } = useMoney()
const { data, load } = useFinancialOverview()

const series = computed(() => [
  { name: 'Collected', data: (data.value?.byClass ?? []).map(c => c.collected) },
  { name: 'Outstanding', data: (data.value?.byClass ?? []).map(c => c.outstanding) }
])
const options = computed(() => ({
  chart: { stacked: true },
  colors: ['#16a34a', '#dc2626'],
  plotOptions: { bar: { horizontal: true, borderRadius: 3, barHeight: '60%' } },
  xaxis: { categories: (data.value?.byClass ?? []).map(c => c.className), labels: { formatter: (v: number) => format(v) } },
  tooltip: { shared: true, intersect: false, y: { formatter: (v: number) => format(v) } }
}))

onMounted(() => load())
</script>
