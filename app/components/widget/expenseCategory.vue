<template>
  <ReportFinanceChart :title="title || 'Expenses by Category'" :subtitle="subtitle" :loading="!data || loading"
    :empty="!data?.expensesByCategory.length" empty-text="No expenses recorded this academic year."
    :series="[{ name: 'Spent', data: (data?.expensesByCategory ?? []).map(c => c.amount) }]" :options="options"
    :height="Math.max(280, (data?.expensesByCategory.length ?? 0) * 36 + 80)" />
</template>

<script setup lang="ts">
// Expenses recorded this academic year, by category - the same figures as the Reports section.
const { title } = defineProps<{ title?: string }>()
const { format } = useMoney()
const { data, loading, load } = useFinancialOverview()

const subtitle = computed(() => data.value
  ? `${data.value.academicYearName}: ${format(data.value.summary.expenses)} in ${(data.value.expensesByCategory ?? []).reduce((n, c) => n + c.count, 0)} entries`
  : undefined)

const options = computed(() => ({
  colors: ['#dc2626'],
  plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '55%' } },
  xaxis: { categories: (data.value?.expensesByCategory ?? []).map(c => c.category), labels: { formatter: (v: number) => format(v) } },
  tooltip: { y: { formatter: (v: number) => format(v) } },
  legend: { show: false }
}))

// The Expenses page calls this after an expense is added or changed.
async function fetchRecord() {
  await load(true)
}
defineExpose({ fetchRecord })

onMounted(() => load())
</script>
