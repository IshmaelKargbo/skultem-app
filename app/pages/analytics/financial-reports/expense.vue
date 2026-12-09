<template>
  <div class="px-4 md:px-6 space-y-4">
    <GuideBar topic="fin-report-expense" />
    <ReportHeader />

    <UAlert v-if="data && !data.costsIncluded" color="neutral" variant="subtle" icon="i-lucide-info"
      title="Expenses are school-wide" description="You can see the fees of your own sections only, so the school's expenses and payroll aren't shown here." />

    <template v-else>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Metric :record="{ label: 'Expenses', icon: TOTAL_EXPENSES, color: 'error', isReady: !loading,
          value: format(data?.summary.expenses ?? 0), subtle: `${entries} entr${entries === 1 ? 'y' : 'ies'} recorded` }" />
        <Metric :record="{ label: 'Payroll (net pay)', icon: 'i-lucide-wallet', color: 'warning', isReady: !loading,
          value: format(data?.summary.payroll ?? 0), subtle: 'Generated payroll runs' }" />
        <Metric :record="{ label: 'Total costs', icon: 'i-lucide-arrow-down-right', color: 'neutral', isReady: !loading,
          value: format(data?.summary.totalCosts ?? 0),
          subtle: data?.summary.totalIncome ? `${percentOf(data.summary.totalCosts, data.summary.totalIncome)}% of money in` : undefined }" />
      </div>

      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ReportFinanceChart data-guide="fr-expense-chart" title="Spending by category" subtitle="Recorded expenses"
          :loading="loading" :empty="!data?.expensesByCategory.length" emptyText="No expenses recorded for this period."
          :series="[{ name: 'Spent', data: (data?.expensesByCategory ?? []).map(c => c.amount) }]"
          :options="categoryOptions" :height="Math.max(280, (data?.expensesByCategory.length ?? 0) * 36 + 80)" />
        <ReportFinanceChart title="Costs by month" subtitle="Expenses and payroll paid out each month"
          :loading="loading" :empty="!hasCosts" emptyText="No expenses or payroll for this period."
          :series="monthSeries" :options="monthOptions" />
      </div>

      <UCard v-if="data?.expensesByCategory.length" :ui="{ body: 'p-0 sm:p-0' }">
        <UTable :data="data.expensesByCategory" :columns="columns">
          <template #amount-cell="{ row }"><span class="font-semibold">{{ format(row.original.amount) }}</span></template>
          <template #share-cell="{ row }">
            <div class="flex w-36 items-center gap-2">
              <UProgress :model-value="percentOf(row.original.amount, data!.summary.expenses)" size="sm" color="error" />
              <span class="text-xs tabular-nums">{{ percentOf(row.original.amount, data!.summary.expenses) }}%</span>
            </div>
          </template>
        </UTable>
      </UCard>
    </template>
  </div>
</template>

<script lang="ts" setup>
const { format } = useMoney()
const { data, loading } = useFinancialOverview()

const entries = computed(() => (data.value?.expensesByCategory ?? []).reduce((n, c) => n + c.count, 0))
const hasCosts = computed(() => (data.value?.byMonth ?? []).some(m => m.expenses > 0 || m.payroll > 0))

const categoryOptions = computed(() => ({
  colors: ['#dc2626'],
  plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '55%' } },
  xaxis: { categories: (data.value?.expensesByCategory ?? []).map(c => c.category), labels: { formatter: (v: number) => format(v) } },
  tooltip: { y: { formatter: (v: number) => format(v) } },
  legend: { show: false }
}))

const monthSeries = computed(() => [
  { name: 'Expenses', data: (data.value?.byMonth ?? []).map(m => m.expenses) },
  { name: 'Payroll', data: (data.value?.byMonth ?? []).map(m => m.payroll) }
])
const monthOptions = computed(() => ({
  chart: { stacked: true },
  colors: ['#dc2626', '#f59e0b'],
  plotOptions: { bar: { borderRadius: 4, columnWidth: '50%' } },
  xaxis: { categories: (data.value?.byMonth ?? []).map(m => m.label) },
  yaxis: { labels: { formatter: (v: number) => format(v) } },
  tooltip: { shared: true, intersect: false, y: { formatter: (v: number) => format(v) } }
}))

const columns = [
  { accessorKey: 'category', header: 'Category' },
  { accessorKey: 'count', header: 'Entries' },
  { accessorKey: 'amount', header: 'Amount' },
  { id: 'share', header: 'Share of expenses' }
]

onMounted(() => {
  useAppStore().setTitle('Reports')
  document.title = 'Expenses | Reports | Skultem'
})

definePageMeta({
  role: [Role.ACCOUNTANT, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN]
})
</script>
