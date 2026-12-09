<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const store = useTransactionStore()
const { records: data, meta, loading } = storeToRefs(store)
const { format } = useMoney()
const scrollContainer = inject<Ref<HTMLElement | null>>('scrollContainer')

// How an entry reads: by what it is, not just debit/credit - a fee charge is a debit on the ledger but no money
// left the school, and a reversal takes back a payment that was never received.
type EntryStyle = { icon: string, color: 'success' | 'error' | 'neutral' | 'warning', sign: string, text: string, label: string }
function directionStyle(direction: string, type?: string): EntryStyle {
  const credit = direction === 'CREDIT'
  if (type === 'FEE_ASSIGNMENT') {
    return { icon: STUDENT_FEES_ICON, color: 'neutral', sign: credit ? '−' : '', text: 'text-muted', label: credit ? 'Charge removed' : 'Fee charged' }
  }
  if (type === 'ADJUSTMENT') {
    return { icon: 'i-lucide-undo-2', color: 'warning', sign: '−', text: 'text-warning', label: 'Payment reversed' }
  }
  if (type === 'EXPENSE' || type === 'PAYROLL') {
    return credit
      ? { icon: CREDIT_ICON, color: 'success', sign: '+', text: 'text-success', label: 'Correction' }
      : { icon: DEBIT_ICON, color: 'error', sign: '−', text: 'text-error', label: 'Money out' }
  }
  return credit
    ? { icon: CREDIT_ICON, color: 'success', sign: '+', text: 'text-success', label: 'Money in' }
    : { icon: DEBIT_ICON, color: 'error', sign: '−', text: 'text-error', label: 'Refund' }
}

const columns = [
  { accessorKey: 'createdAt', header: 'Date' },
  { accessorKey: 'type', header: 'Type' },
  { accessorKey: 'referenceType', header: 'Reference' },
  { accessorKey: 'direction', header: 'What It Is' },
  { accessorKey: 'amount', header: 'Amount', meta: { class: { th: 'text-right', td: 'text-right' } } },
  { accessorKey: 'balance', header: 'Ledger Balance', meta: { class: { th: 'text-right', td: 'text-right' } } },
]

// --- Filters: the same row as the Student Ledger, Students and Teachers lists ---------------------
const sortOptions = [
  { label: 'Newest first', value: 'desc' },
  { label: 'Oldest first', value: 'asc' },
]
const DEFAULT_SORT = 'desc'

const filters = ref<Record<string, string>>({
  type: String(route.query.type ?? ''),
  direction: String(route.query.direction ?? ''),
  referenceType: String(route.query.referenceType ?? ''),
  from: String(route.query.from ?? ''),
  to: String(route.query.to ?? ''),
  sort: String(route.query.sort ?? DEFAULT_SORT),
})

const filterFields = computed(() => [
  { key: 'type', label: 'Type', type: 'select' as const, options: typeOptions, placeholder: 'All Types' },
  { key: 'direction', label: 'Direction', type: 'select' as const, options: directionOptions, placeholder: 'All Directions' },
  { key: 'referenceType', label: 'Reference', type: 'select' as const, options: referenceTypeOptions, placeholder: 'All References' },
  { key: 'from', label: 'From', type: 'date' as const },
  { key: 'to', label: 'To', type: 'date' as const },
  { key: 'sort', label: 'Sort by', type: 'select' as const, options: sortOptions, default: DEFAULT_SORT, required: true },
])

const page = computed<number>({
  get: () => Number(route.query.page ?? 1),
  set: (val) => updateQuery({ page: val })
})

const size = computed<number>({
  get: () => Number(route.query.size ?? runtimeConf().limit),
  set: (val) => updateQuery({ size: val })
})

function updateQuery(newQuery: Record<string, any>) {
  router.replace({ query: { ...route.query, ...newQuery } })
}

async function fetchRecord() {
  await store.fetchAll(page.value, size.value, {
    type: filters.value.type || undefined,
    direction: filters.value.direction || undefined,
    referenceType: filters.value.referenceType || undefined,
    from: filters.value.from || undefined,
    to: filters.value.to || undefined,
    sort: filters.value.sort === DEFAULT_SORT ? undefined : filters.value.sort,
  })
}

watch(() => page.value, () => {
  nextTick(() => {
    scrollContainer?.value?.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  })

  fetchRecord()
}, { immediate: true })

// Any filter change goes back to page 1 and is kept in the URL, so a filtered view can be shared or reloaded.
watch(filters, () => {
  updateQuery({
    type: filters.value.type || undefined,
    direction: filters.value.direction || undefined,
    referenceType: filters.value.referenceType || undefined,
    from: filters.value.from || undefined,
    to: filters.value.to || undefined,
    sort: filters.value.sort === DEFAULT_SORT ? undefined : filters.value.sort,
    page: 1,
  })

  if (page.value === 1) fetchRecord()
})

onMounted(() => {
  if (!route.query.page) {
    updateQuery({ page: page.value })
  }
})
</script>

<template>
  <UCard :ui="{ body: 'p-0 sm:p-0', header: 'p-0 sm:p-0' }">
    <template #header>
      <div>
        <div class="flex items-center justify-between gap-2 px-4 py-3">
          <div>
            <p>Transactions</p>
            <p class="text-xs text-muted">Complete financial transaction history</p>
          </div>
          <div class="flex items-center gap-2">
            <GuideBar topic="finance-transactions" />
            <FilterDrawer v-model="filters" :fields="filterFields" title="Filter transactions"
              description="Narrow the list by type, direction, reference or date" />
          </div>
        </div>
      </div>
    </template>

    <!-- Desktop table -->
    <UTable class="hidden md:block" :columns="columns" :data="data" :loading="loading">
      <template #empty>
        <div class="flex flex-col items-center gap-2 py-10">
          <UIcon name="i-lucide-receipt" class="text-4xl text-gray-400" />
          <p class="text-gray-500">No transactions found.</p>
        </div>
      </template>
      <template #loading>
        <TableLoading :size="columns.length" />
      </template>
      <template #createdAt-cell="{ row }">
        <p class="text-xs text-muted">{{ formatDate(row.original.createdAt) }}</p>
      </template>
      <template #type-cell="{ row }">
        <p class="font-medium">{{ clean(row.original.type) }}</p>
      </template>
      <template #referenceType-cell="{ row }">
        <p class="text-muted">{{ clean(row.original.referenceType) }}</p>
      </template>
      <template #direction-cell="{ row }">
        <UBadge :icon="directionStyle(row.original.direction, row.original.type).icon"
          :color="directionStyle(row.original.direction, row.original.type).color" :label="directionStyle(row.original.direction, row.original.type).label"
          variant="subtle" />
      </template>
      <template #amount-cell="{ row }">
        <p class="font-semibold" :class="directionStyle(row.original.direction, row.original.type).text">
          {{ directionStyle(row.original.direction, row.original.type).sign }} {{ format(row.original.amount) }}
        </p>
      </template>
      <template #balance-cell="{ row }">
        <p class="font-semibold text-info">{{ format(row.original.balance) }}</p>
      </template>
    </UTable>

    <!-- Mobile list: one clean row per transaction -->
    <div class="md:hidden">
      <template v-if="loading">
        <div v-for="i in 6" :key="i" class="border-b border-default px-4 py-3 last:border-0">
          <div class="flex items-center justify-between gap-3">
            <div class="space-y-2">
              <USkeleton class="h-4 w-28" />
              <USkeleton class="h-3 w-36" />
            </div>
            <div class="space-y-2">
              <USkeleton class="h-4 w-20" />
              <USkeleton class="ml-auto h-3 w-16" />
            </div>
          </div>
        </div>
      </template>

      <template v-else-if="data?.length">
        <div v-for="item in data" :key="item.id"
          class="flex items-center justify-between gap-3 border-b border-default px-4 py-3 last:border-0">
          <div class="min-w-0 space-y-1">
            <p class="truncate text-sm font-semibold text-highlighted">{{ clean(item.type) }}</p>
            <div class="flex items-center gap-2 text-xs text-muted">
              <p class="truncate">{{ directionStyle(item.direction, item.type).label }}</p>
              <p>·</p>
              <p class="shrink-0">{{ formatDate(item.createdAt) }}</p>
            </div>
          </div>

          <div class="shrink-0 space-y-1 text-right">
            <p class="text-sm font-bold" :class="directionStyle(item.direction, item.type).text">
              {{ directionStyle(item.direction, item.type).sign }} {{ format(item.amount) }}
            </p>
            <p class="text-xs text-muted">Balance {{ format(item.balance) }}</p>
          </div>
        </div>
      </template>

      <div v-else class="flex flex-col items-center gap-2 py-12">
        <UIcon name="i-lucide-receipt" class="text-4xl text-gray-400" />
        <p class="text-sm text-gray-500">No transactions found.</p>
      </div>
    </div>

    <!-- Card view -->

    <template #footer>
      <div class="flex flex-col items-center justify-between gap-2 md:flex-row">
        <Showing :meta="meta" />
        <UPagination size="sm" v-model:page="page" :page-size="meta.size" :items-per-page="meta.size"
          :total="meta.total" show-edges />
      </div>
    </template>
  </UCard>
</template>
