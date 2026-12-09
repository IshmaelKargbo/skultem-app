<template>
  <div class="px-4 md:px-6 space-y-4">
    <GuideBar topic="fin-report-outstanding" />
    <ReportHeader />

    <UCard data-guide="fr-outstanding-chart" :ui="{ body: 'p-0 sm:p-0' }">
      <template #header>
        <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p class="font-semibold text-highlighted">Still owed, by class</p>
            <p class="text-xs text-muted">Most owed first - net of discounts, so it matches each student's fee screen</p>
          </div>
          <UButton to="/fees-payment/reports/student-balances" label="See each student" icon="i-lucide-users"
            size="sm" variant="soft" color="neutral" />
        </div>
      </template>
      <UTable :data="owing" :columns="columns" :loading="loading">
        <template #empty>
          <div class="flex flex-col items-center gap-2 py-10">
            <UIcon name="i-lucide-badge-check" class="text-4xl text-success" />
            <p class="text-sm text-muted">Nothing is owed for this period.</p>
          </div>
        </template>
        <template #students-cell="{ row }">
          <span class="tabular-nums">{{ row.original.studentsOwing }} of {{ row.original.students }}</span>
        </template>
        <template #expected-cell="{ row }">{{ format(row.original.expected) }}</template>
        <template #collected-cell="{ row }"><span class="text-success">{{ format(row.original.collected) }}</span></template>
        <template #outstanding-cell="{ row }">
          <span class="font-semibold text-error">{{ format(row.original.outstanding) }}</span>
          <p class="text-xs text-muted">{{ percentOf(row.original.outstanding, totalOutstanding) }}% of all owed</p>
        </template>
        <template #collectionRate-cell="{ row }">
          <div class="flex w-32 items-center gap-2">
            <UProgress :model-value="row.original.collectionRate" size="sm" :color="rateColor(row.original.collectionRate)" />
            <span class="text-xs tabular-nums">{{ row.original.collectionRate }}%</span>
          </div>
        </template>
      </UTable>
      <template v-if="owing.length" #footer>
        <div class="flex flex-wrap justify-between gap-2 text-sm">
          <span class="text-muted">{{ data?.summary.studentsOwing }} student{{ data?.summary.studentsOwing === 1 ? '' : 's' }}
            across {{ owing.length }} class{{ owing.length === 1 ? '' : 'es' }}</span>
          <span class="font-semibold text-error">{{ format(totalOutstanding) }} outstanding</span>
        </div>
      </template>
    </UCard>

    <p v-if="paidUp.length" class="text-sm text-muted">
      <UIcon name="i-lucide-badge-check" class="mr-1 inline size-4 align-text-bottom text-success" />
      Fully paid: {{ paidUp.map(c => c.className).join(', ') }}.
    </p>
  </div>
</template>

<script lang="ts" setup>
const { format } = useMoney()
const { data, loading } = useFinancialOverview()

const rateColor = (rate: number) => (rate >= 75 ? 'success' : rate >= 40 ? 'warning' : 'error')
const owing = computed(() => (data.value?.byClass ?? []).filter(c => c.outstanding > 0))
const paidUp = computed(() => (data.value?.byClass ?? []).filter(c => c.outstanding <= 0 && c.expected > 0))
const totalOutstanding = computed(() => data.value?.summary.outstanding ?? 0)

const columns = [
  { accessorKey: 'className', header: 'Class' },
  { accessorKey: 'students', header: 'Students owing' },
  { accessorKey: 'expected', header: 'Expected' },
  { accessorKey: 'collected', header: 'Collected' },
  { accessorKey: 'outstanding', header: 'Outstanding' },
  { accessorKey: 'collectionRate', header: 'Collected %' }
]

onMounted(() => {
  useAppStore().setTitle('Reports')
  document.title = 'Outstanding Fees | Reports | Skultem'
})

definePageMeta({
  role: [Role.ACCOUNTANT, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN, Role.PROPRIETOR]
})
</script>
