<template>
  <ReportFinanceChart title="Fee Collection by Category" subtitle="Collected and still owed for each fee type this year"
    :loading="!data" :empty="!data?.byFeeCategory.length" empty-text="No fees have been charged this year."
    :series="series" :options="options" :height="Math.max(280, (data?.byFeeCategory.length ?? 0) * 40 + 80)" />
</template>

<script setup lang="ts">
// This year's school fees per category, net of discounts.
const { format } = useMoney()
const { data, load } = useFinancialOverview()

const series = computed(() => [
  { name: 'Collected', data: (data.value?.byFeeCategory ?? []).map(c => c.collected) },
  { name: 'Outstanding', data: (data.value?.byFeeCategory ?? []).map(c => c.outstanding) }
])
const options = computed(() => ({
  chart: { stacked: true },
  colors: ['#16a34a', '#dc2626'],
  plotOptions: { bar: { horizontal: true, borderRadius: 3, barHeight: '60%' } },
  xaxis: { categories: (data.value?.byFeeCategory ?? []).map(c => c.categoryName), labels: { formatter: (v: number) => format(v) } },
  tooltip: { shared: true, intersect: false, y: { formatter: (v: number) => format(v) } }
}))

onMounted(() => load())
</script>
