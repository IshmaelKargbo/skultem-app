<template>
  <div class="px-4 md:px-6 space-y-4">
    <GuideBar topic="fin-report-revenue" />
    <ReportHeader />

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ReportFinanceChart data-guide="fr-revenue-trend" title="Money in by month"
        subtitle="School-fee payments and material sales received each month" :loading="loading"
        :empty="!monthsWithIncome" :series="incomeSeries" :options="incomeOptions" />
      <ReportFinanceChart data-guide="fr-revenue-class" title="Fees by class"
        subtitle="Collected and still owed, net of discounts" :loading="loading" :empty="!data?.byClass.length"
        empty-text="No fees have been charged for this period." :series="classSeries" :options="classOptions"
        :height="Math.max(300, (data?.byClass.length ?? 0) * 34 + 80)" />
    </div>

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <UCard class="lg:col-span-2" :ui="{ body: 'p-0 sm:p-0' }">
        <template #header>
          <p class="font-semibold text-highlighted">Fees by term</p>
          <p class="text-xs text-muted">Each term's fees: expected, collected and what is still owed</p>
        </template>
        <UTable :data="data?.byTerm ?? []" :columns="termColumns" :loading="loading">
          <template #empty>
            <p class="py-8 text-center text-sm text-muted">No fees have been charged for this period.</p>
          </template>
          <template #expected-cell="{ row }">{{ format(row.original.expected) }}</template>
          <template #collected-cell="{ row }"><span class="text-success">{{ format(row.original.collected) }}</span></template>
          <template #outstanding-cell="{ row }"><span :class="row.original.outstanding > 0 ? 'text-error' : 'text-muted'">{{ format(row.original.outstanding) }}</span></template>
          <template #collectionRate-cell="{ row }">
            <div class="flex w-32 items-center gap-2">
              <UProgress :model-value="row.original.collectionRate" size="sm" :color="rateColor(row.original.collectionRate)" />
              <span class="text-xs tabular-nums">{{ row.original.collectionRate }}%</span>
            </div>
          </template>
        </UTable>
      </UCard>

      <UCard>
        <template #header>
          <p class="font-semibold text-highlighted">How fees were paid</p>
          <p class="text-xs text-muted">By payment method</p>
        </template>
        <div v-if="loading" class="space-y-3">
          <USkeleton v-for="i in 3" :key="i" class="h-8 w-full" />
        </div>
        <p v-else-if="!data?.paymentMethods.length" class="py-8 text-center text-sm text-muted">No payments yet.</p>
        <ul v-else class="space-y-3">
          <li v-for="m in data.paymentMethods" :key="m.method" class="space-y-1">
            <div class="flex items-center justify-between text-sm">
              <span class="font-medium">{{ parsePaymentMethod[m.method] || m.method }}</span>
              <span class="tabular-nums">{{ format(m.amount) }}</span>
            </div>
            <UProgress :model-value="percentOf(m.amount, data.summary.feeIncome)" size="sm" />
            <p class="text-xs text-muted">{{ m.count }} payment{{ m.count === 1 ? '' : 's' }} ·
              {{ percentOf(m.amount, data.summary.feeIncome) }}%</p>
          </li>
        </ul>
      </UCard>
    </div>
  </div>
</template>

<script lang="ts" setup>
const { format } = useMoney()
const { data, loading } = useFinancialOverview()

const rateColor = (rate: number) => (rate >= 75 ? 'success' : rate >= 40 ? 'warning' : 'error')

const monthsWithIncome = computed(() => (data.value?.byMonth ?? []).some(m => m.feeIncome > 0 || m.salesIncome > 0))
const incomeSeries = computed(() => {
  const months = data.value?.byMonth ?? []
  const series = [{ name: 'School fees', data: months.map(m => m.feeIncome) }]
  if (months.some(m => m.salesIncome > 0)) series.push({ name: 'Material sales', data: months.map(m => m.salesIncome) })
  return series
})
const incomeOptions = computed(() => ({
  chart: { stacked: true },
  colors: ['#16a34a', '#0ea5e9'],
  plotOptions: { bar: { borderRadius: 4, columnWidth: '50%' } },
  xaxis: { categories: (data.value?.byMonth ?? []).map(m => m.label) },
  yaxis: { labels: { formatter: (v: number) => format(v) } },
  tooltip: { shared: true, intersect: false, y: { formatter: (v: number) => format(v) } }
}))

// Most owed first (the backend's order), so the classes to follow up are at the top.
const classSeries = computed(() => [
  { name: 'Collected', data: (data.value?.byClass ?? []).map(c => c.collected) },
  { name: 'Outstanding', data: (data.value?.byClass ?? []).map(c => c.outstanding) }
])
const classOptions = computed(() => ({
  chart: { stacked: true },
  colors: ['#16a34a', '#dc2626'],
  plotOptions: { bar: { horizontal: true, borderRadius: 3, barHeight: '60%' } },
  xaxis: { categories: (data.value?.byClass ?? []).map(c => c.className), labels: { formatter: (v: number) => format(v) } },
  tooltip: { shared: true, intersect: false, y: { formatter: (v: number) => format(v) } }
}))

const termColumns = [
  { accessorKey: 'termName', header: 'Term' },
  { accessorKey: 'expected', header: 'Expected' },
  { accessorKey: 'collected', header: 'Collected' },
  { accessorKey: 'outstanding', header: 'Outstanding' },
  { accessorKey: 'collectionRate', header: 'Collected %' }
]

onMounted(() => {
  useAppStore().setTitle('Reports')
  document.title = 'Revenue | Reports | Skultem'
})

definePageMeta({
  role: [Role.ACCOUNTANT, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN, Role.PROPRIETOR]
})
</script>
