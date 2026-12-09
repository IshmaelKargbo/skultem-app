<template>
  <ReportFinanceChart title="Fee Collection Status" subtitle="Students by how much of their fees they have paid this year"
    type="donut" :loading="!data" :empty="!data?.summary.students" empty-text="No fees have been charged this year."
    :series="series" :options="options" :height="320" />
</template>

<script setup lang="ts">
// Each student's fees together (net of discounts): all paid, part paid, or nothing paid yet.
const { data, load } = useFinancialOverview()

const series = computed(() => {
  const s = data.value?.summary
  return s ? [s.studentsFullyPaid, s.studentsPartlyPaid, s.studentsNotPaid] : []
})
const options = computed(() => ({
  labels: ['Fully paid', 'Part paid', 'Nothing paid yet'],
  colors: ['#16a34a', '#eab308', '#dc2626'],
  dataLabels: { enabled: true, formatter: (v: number) => `${v.toFixed(0)}%` },
  tooltip: { y: { formatter: (v: number) => `${v} student${v === 1 ? '' : 's'}` } }
}))

onMounted(() => load())
</script>
