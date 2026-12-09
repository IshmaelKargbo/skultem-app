<template>
  <div class="px-4 md:px-6 space-y-4">
    <GuideBar topic="fin-report-profit-loss" />
    <ReportHeader />

    <UAlert v-if="data && !data.costsIncluded" color="neutral" variant="subtle" icon="i-lucide-info"
      title="Profit & loss is school-wide" description="You can see the fees of your own sections only, so the school's profit and loss isn't shown here." />

    <template v-else>
      <div data-guide="fr-pl-totals" class="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <!-- The statement -->
        <UCard>
          <template #header>
            <p class="font-semibold text-highlighted">Statement</p>
            <p class="text-xs text-muted">{{ data ? `${formatDate(data.from)} – ${formatDate(data.to)}` : '' }}</p>
          </template>
          <div v-if="loading || !data" class="space-y-3">
            <USkeleton v-for="i in 6" :key="i" class="h-5 w-full" />
          </div>
          <dl v-else class="space-y-2 text-sm">
            <p class="text-xs font-semibold uppercase tracking-wide text-muted">Money in</p>
            <div class="flex justify-between"><dt>School fees received</dt><dd class="tabular-nums">{{ format(data.summary.feeIncome) }}</dd></div>
            <div class="flex justify-between"><dt>Material sales</dt><dd class="tabular-nums">{{ format(data.summary.salesIncome) }}</dd></div>
            <div class="flex justify-between border-t border-default pt-2 font-semibold"><dt>Total in</dt><dd class="tabular-nums text-success">{{ format(data.summary.totalIncome) }}</dd></div>

            <p class="pt-3 text-xs font-semibold uppercase tracking-wide text-muted">Money out</p>
            <div class="flex justify-between"><dt>Expenses</dt><dd class="tabular-nums">{{ format(data.summary.expenses) }}</dd></div>
            <div class="flex justify-between"><dt>Payroll (net pay)</dt><dd class="tabular-nums">{{ format(data.summary.payroll) }}</dd></div>
            <div class="flex justify-between border-t border-default pt-2 font-semibold"><dt>Total out</dt><dd class="tabular-nums text-error">{{ format(data.summary.totalCosts) }}</dd></div>

            <div class="mt-3 flex justify-between rounded-lg p-3 text-base font-bold"
              :class="data.summary.net < 0 ? 'bg-error/10 text-error' : 'bg-success/10 text-success'">
              <dt>{{ data.summary.net < 0 ? 'Loss' : 'Surplus' }}</dt>
              <dd class="tabular-nums">{{ format(Math.abs(data.summary.net)) }}</dd>
            </div>
            <p class="pt-1 text-xs text-muted">
              Fees still owed ({{ format(data.summary.outstanding) }}) are not counted until they are paid.
            </p>
          </dl>
        </UCard>

        <ReportFinanceChart data-guide="fr-pl-chart" class="lg:col-span-2" title="Month by month"
          subtitle="Money in, money out and what was left each month" :loading="loading" :empty="!hasActivity"
          :series="series" :options="options" />
      </div>

      <UCard v-if="data?.byMonth.length" :ui="{ body: 'p-0 sm:p-0' }">
        <UTable :data="data.byMonth" :columns="columns">
          <template #income-cell="{ row }">{{ format(row.original.feeIncome + row.original.salesIncome) }}</template>
          <template #costs-cell="{ row }">{{ format(row.original.expenses + row.original.payroll) }}</template>
          <template #net-cell="{ row }">
            <span class="font-semibold" :class="row.original.net < 0 ? 'text-error' : 'text-success'">{{ format(row.original.net) }}</span>
          </template>
        </UTable>
      </UCard>
    </template>
  </div>
</template>

<script lang="ts" setup>
import type { ApexOptions } from 'apexcharts'
const { format } = useMoney()
const { data, loading } = useFinancialOverview()

const months = computed(() => data.value?.byMonth ?? [])
const hasActivity = computed(() => months.value.some(m => m.feeIncome || m.salesIncome || m.expenses || m.payroll))

const series = computed(() => [
  { name: 'Money in', type: 'column', data: months.value.map(m => m.feeIncome + m.salesIncome) },
  { name: 'Money out', type: 'column', data: months.value.map(m => m.expenses + m.payroll) },
  { name: 'Left over', type: 'line', data: months.value.map(m => m.net) }
])
const options = computed<ApexOptions>(() => ({
  chart: { type: 'line', stacked: false },
  colors: ['#16a34a', '#dc2626', '#2563eb'],
  stroke: { width: [0, 0, 3], curve: 'smooth' },
  markers: { size: [0, 0, 4] },
  plotOptions: { bar: { borderRadius: 4, columnWidth: '55%' } },
  xaxis: { categories: months.value.map(m => m.label) },
  yaxis: { labels: { formatter: (v: number) => format(v) } },
  tooltip: { shared: true, intersect: false, y: { formatter: (v: number) => format(v) } }
}))

const columns = [
  { accessorKey: 'label', header: 'Month' },
  { id: 'income', header: 'Money in' },
  { id: 'costs', header: 'Money out' },
  { accessorKey: 'net', header: 'Left over' }
]

onMounted(() => {
  useAppStore().setTitle('Reports')
  document.title = 'Profit & Loss | Reports | Skultem'
})

definePageMeta({
  role: [Role.ACCOUNTANT, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN, Role.PROPRIETOR]
})
</script>
