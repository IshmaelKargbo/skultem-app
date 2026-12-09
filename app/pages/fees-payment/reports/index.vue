<template>
  <div class="space-y-3 px-4 md:px-6">
    <div data-guide="fin-report-tabs"><FeeReportSectionNav /></div>

    <Heading title="Fees Dashboard" subtitle="The school's current fee position for the selected academic year and term.">
      <UButton icon="i-lucide-download" color="primary" class="justify-center" :loading="downloading"
        :disabled="!dashboard" @click="downloadPdf">
        Export PDF
      </UButton>
    </Heading>

    <GuideBar topic="finance-fee-reports" />
    <FilterBar data-guide="fin-report-filters" :model-value="filters" :fields="filterFields" title="Filter fees dashboard"
      description="Choose the term" @update:model-value="Object.assign(filters, $event)" />

    <UCard v-if="loading">
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <USkeleton v-for="i in 8" :key="i" class="h-24 w-full" />
      </div>
    </UCard>

    <template v-else-if="dashboard">
      <div id="fees-dashboard-preview" class="rounded-lg bg-white text-gray-900 px-2">
        <div class="mb-4 border-b-4 border-primary-500 pb-5 pt-6 text-center sm:pt-8">
          <img v-if="logoSrc" :src="logoSrc" class="mx-auto size-40 object-contain" alt="School logo">
          <h2 class="text-xl font-black tracking-wide">{{ schoolName }}</h2>
          <p class="mt-1 text-sm font-semibold text-gray-600">Fees Dashboard</p>
          <div class="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-gray-500">
            <span>Academic Year: {{ dashboard.academicYearName || '—' }}</span>
            <span v-if="dashboard.termName">Term: {{ dashboard.termName }}</span>
          </div>
        </div>

        <div class="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div v-for="t in tiles" :key="t.label" class="rounded-xl bg-primary-50 p-3 text-center">
            <p class="text-xs text-gray-500">{{ t.label }}</p>
            <p class="text-lg font-bold text-primary-600">{{ t.value }}</p>
          </div>
        </div>

        <FeeReportInsightSection data-guide="fin-report-insights" title="Key Insights" :items="insights" />

        <h3 class="mb-2 mt-6 text-sm font-semibold text-gray-700">Fee Collection</h3>
        <div class="overflow-x-auto">
          <table class="w-full min-w-max border-collapse text-sm">
            <thead>
              <tr class="bg-gray-50">
                <th class="border border-gray-200 p-2.5 text-left font-semibold">Item</th>
                <th class="border border-gray-200 p-2.5 text-right font-semibold">Amount</th>
                <th class="border border-gray-200 p-2.5 text-center font-semibold">Share of Expected</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in collectionRows" :key="r.label" :class="r.alert ? 'bg-red-50' : ''">
                <td class="border border-gray-200 p-2.5">{{ r.label }}</td>
                <td class="border border-gray-200 p-2.5 text-right font-semibold"
                  :class="r.alert ? 'text-red-600' : 'text-gray-700'">{{ format(r.amount) }}</td>
                <td class="border border-gray-200 p-2.5 text-center">{{ r.share }}%</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 class="mb-2 mt-6 text-sm font-semibold text-gray-700">Student Payment Status</h3>
        <div class="overflow-x-auto">
          <table class="w-full min-w-max border-collapse text-sm">
            <thead>
              <tr class="bg-gray-50">
                <th class="border border-gray-200 p-2.5 text-left font-semibold">Status</th>
                <th class="border border-gray-200 p-2.5 text-center font-semibold">Students</th>
                <th class="border border-gray-200 p-2.5 text-center font-semibold">Share of Students</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in statusRows" :key="r.label" :class="r.alert ? 'bg-red-50' : ''">
                <td class="border border-gray-200 p-2.5">{{ r.label }}</td>
                <td class="border border-gray-200 p-2.5 text-center font-semibold">{{ r.count }}</td>
                <td class="border border-gray-200 p-2.5 text-center">{{ r.share }}%</td>
              </tr>
              <tr class="bg-gray-50 font-semibold">
                <td class="border border-gray-200 p-2.5">Total</td>
                <td class="border border-gray-200 p-2.5 text-center">{{ dashboard.totalStudents }}</td>
                <td class="border border-gray-200 p-2.5 text-center">100%</td>
              </tr>
            </tbody>
          </table>
        </div>

        <template v-if="overview?.byClass.length">
          <h3 class="mb-2 mt-6 text-sm font-semibold text-gray-700">Fees by Class</h3>
          <p class="mb-2 text-xs text-gray-500">Most owed first.</p>
          <div class="overflow-x-auto">
            <table class="w-full min-w-max border-collapse text-sm">
              <thead>
                <tr class="bg-gray-50">
                  <th class="border border-gray-200 p-2.5 text-left font-semibold">Class</th>
                  <th class="border border-gray-200 p-2.5 text-center font-semibold">Students Owing</th>
                  <th class="border border-gray-200 p-2.5 text-right font-semibold">Expected</th>
                  <th class="border border-gray-200 p-2.5 text-right font-semibold">Collected</th>
                  <th class="border border-gray-200 p-2.5 text-right font-semibold">Outstanding</th>
                  <th class="border border-gray-200 p-2.5 text-center font-semibold">Collected %</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in overview.byClass" :key="c.className" :class="c.collectionRate < 50 && c.outstanding > 0 ? 'bg-red-50' : ''">
                  <td class="border border-gray-200 p-2.5">{{ c.className }}</td>
                  <td class="border border-gray-200 p-2.5 text-center">{{ c.studentsOwing }} of {{ c.students }}</td>
                  <td class="border border-gray-200 p-2.5 text-right">{{ format(c.expected) }}</td>
                  <td class="border border-gray-200 p-2.5 text-right text-green-700">{{ format(c.collected) }}</td>
                  <td class="border border-gray-200 p-2.5 text-right font-semibold" :class="c.outstanding > 0 ? 'text-red-600' : 'text-gray-500'">{{ format(c.outstanding) }}</td>
                  <td class="border border-gray-200 p-2.5 text-center">{{ c.collectionRate }}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>

        <template v-if="overview?.byFeeCategory.length">
          <h3 class="mb-2 mt-6 text-sm font-semibold text-gray-700">Fees by Category</h3>
          <div class="overflow-x-auto">
            <table class="w-full min-w-max border-collapse text-sm">
              <thead>
                <tr class="bg-gray-50">
                  <th class="border border-gray-200 p-2.5 text-left font-semibold">Fee</th>
                  <th class="border border-gray-200 p-2.5 text-right font-semibold">Expected</th>
                  <th class="border border-gray-200 p-2.5 text-right font-semibold">Collected</th>
                  <th class="border border-gray-200 p-2.5 text-right font-semibold">Outstanding</th>
                  <th class="border border-gray-200 p-2.5 text-center font-semibold">Collected %</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in overview.byFeeCategory" :key="c.categoryName">
                  <td class="border border-gray-200 p-2.5">{{ c.categoryName }}</td>
                  <td class="border border-gray-200 p-2.5 text-right">{{ format(c.expected) }}</td>
                  <td class="border border-gray-200 p-2.5 text-right text-green-700">{{ format(c.collected) }}</td>
                  <td class="border border-gray-200 p-2.5 text-right font-semibold" :class="c.outstanding > 0 ? 'text-red-600' : 'text-gray-500'">{{ format(c.outstanding) }}</td>
                  <td class="border border-gray-200 p-2.5 text-center">{{ c.collectionRate }}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>

        <p class="mt-6 text-center text-[10px] uppercase tracking-widest text-gray-300">
          Generated by Skultem &middot; {{ generatedDate }}
        </p>
      </div>
    </template>

    <UCard v-else>
      <div class="flex flex-col items-center justify-center py-14 text-center">
        <UIcon name="i-lucide-banknote" class="mb-3 size-10 text-muted" />
        <p class="text-sm font-medium text-highlighted">No fee data found for this period.</p>
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
const academicYearStore = useAcademicYearStore()
const termStore = useTermStore()
const store = useFeeReportStore()
const { school } = useSchoolInfo()
const { format } = useMoney()
const { success, error: toastError } = useNotify()

const filters = reactive({
  academicYearId: '',
  termId: '',
})

const downloading = ref(false)

const academicYears = computed(() => academicYearStore.list)
const terms = computed(() => termStore.records.map(t => ({ label: t.name, value: t.id })))

const dashboard = computed(() => store.dashboard)
// The class and fee-category breakdown, from the same fee rows (see FinancialOverviewUseCase).
const overview = ref<FinancialOverview | null>(null)
const loading = computed(() => store.loading)

const schoolName = computed(() => school.value?.name || 'Skultem')
const { logoSrc, loadLogo, ready: logoReady } = useReportLogo()
const generatedDate = computed(() => new Date().toLocaleDateString())

const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0)

const tiles = computed(() => {
  const d = dashboard.value
  if (!d) return []
  return [
    { label: 'Expected', value: format(d.totalExpected) },
    { label: 'Collected', value: format(d.totalCollected) },
    { label: 'Outstanding', value: format(d.totalOutstanding) },
    { label: 'Collection Rate', value: `${d.collectionRate}%` },
  ]
})

const collectionRows = computed(() => {
  const d = dashboard.value
  if (!d) return []
  return [
    { label: 'Total expected', amount: d.totalExpected, share: 100, alert: false },
    { label: 'Total collected', amount: d.totalCollected, share: pct(d.totalCollected, d.totalExpected), alert: false },
    { label: 'Outstanding', amount: d.totalOutstanding, share: pct(d.totalOutstanding, d.totalExpected), alert: d.totalOutstanding > 0 },
  ]
})

const statusRows = computed(() => {
  const d = dashboard.value
  if (!d) return []
  return [
    { label: 'Fully paid', count: d.studentsFullyPaid, share: pct(d.studentsFullyPaid, d.totalStudents), alert: false },
    { label: 'With a balance', count: d.studentsWithBalance, share: pct(d.studentsWithBalance, d.totalStudents), alert: false },
    { label: 'No payment yet', count: d.studentsNoPayment, share: pct(d.studentsNoPayment, d.totalStudents), alert: d.studentsNoPayment > 0 },
  ]
})

// Plain frontend derivations of the numbers already on the page - same approach as the academic
// reports "What needs your attention" section. Only shown when there's real data behind them.
const insights = computed(() => {
  const d = dashboard.value
  if (!d) return []
  const list: { text: string; color: string }[] = []

  if (d.totalExpected > 0) {
    list.push({
      text: `${d.collectionRate}% of expected fees have been collected this ${d.termName ? 'term' : 'year'}.`,
      color: d.collectionRate >= 75 ? 'success' : d.collectionRate >= 40 ? 'warning' : 'error',
    })
  }
  if (d.studentsWithBalance > 0) {
    list.push({
      text: `${d.studentsWithBalance} student${d.studentsWithBalance === 1 ? '' : 's'} ${d.studentsWithBalance === 1 ? 'has' : 'have'} made a partial payment and still owe a balance.`,
      color: 'warning',
    })
  }
  if (d.studentsNoPayment > 0) {
    list.push({
      text: `${d.studentsNoPayment} student${d.studentsNoPayment === 1 ? '' : 's'} ${d.studentsNoPayment === 1 ? 'has' : 'have'} made no payment at all yet.`,
      color: 'error',
    })
  }
  const behind = (overview.value?.byClass ?? []).filter(c => c.outstanding > 0 && c.collectionRate < 50)
  if (behind.length) {
    list.push({
      text: `${behind.length} class${behind.length === 1 ? ' has' : 'es have'} collected less than half of their fees: ${behind.slice(0, 3).map(c => c.className).join(', ')}${behind.length > 3 ? ' and more' : ''}.`,
      color: 'error',
    })
  }
  const mostOwed = overview.value?.byClass.find(c => c.outstanding > 0)
  if (mostOwed && d.totalOutstanding > 0) {
    list.push({
      text: `${mostOwed.className} owes the most: ${format(mostOwed.outstanding)} (${pct(mostOwed.outstanding, d.totalOutstanding)}% of everything outstanding).`,
      color: 'warning',
    })
  }
  if (d.totalStudents > 0 && d.studentsWithBalance === 0 && d.studentsNoPayment === 0) {
    list.push({
      text: 'Every student with a fee obligation has paid in full for this period.',
      color: 'success',
    })
  }
  return list
})

function sanitizeFilename(value: string) {
  return String(value).replace(/[^a-z0-9-_]/gi, '-')
}

let loadRequest = 0
async function loadDashboard() {
  const mine = ++loadRequest
  const [, breakdown] = await Promise.all([
    store.fetchDashboard(filters.academicYearId || undefined, filters.termId || undefined),
    FinancialReportApi().overview(filters.academicYearId || undefined, filters.termId || undefined).catch(() => undefined)
  ])
  if (mine === loadRequest) overview.value = breakdown ?? null
}

// The year picked at the top of the app: follow it, and start the term again (terms belong to a year).
watch(() => academicYearStore.viewingYearId, async (id) => {
  if (!id || id === filters.academicYearId) return
  filters.termId = ''
  filters.academicYearId = id
  await termStore.fetchAll(1, 100)
})

async function downloadPdf() {
  if (!dashboard.value) return
  downloading.value = true
  try {
    await logoReady() // the print-safe logo must be in before the PDF is drawn
    const { $generatePdf } = useNuxtApp()
    const year = dashboard.value.academicYearName
    await $generatePdf('#fees-dashboard-preview', year ? `fees-dashboard-${sanitizeFilename(year)}` : 'fees-dashboard')
    success('Dashboard downloaded')
  } catch (err: any) {
    toastError(err?.message || 'Failed to generate PDF')
  } finally {
    downloading.value = false
  }
}

watch(() => [filters.academicYearId, filters.termId], loadDashboard)

onMounted(async () => {
  loadLogo() // not awaited - fetches in the background, doesn't block the report's own data

  useAppStore().setTitle('Fees Dashboard')
  document.title = 'Fees Dashboard | Skultem'

  await academicYearStore.fetchAll(1, 100)
  filters.academicYearId = academicYearStore.viewingYearId || academicYearStore.activeYear?.id || ''

  await termStore.fetchAll(1, 100)

  await loadDashboard()
})

const filterFields = computed(() => [
  { key: 'termId', label: 'Term', type: 'select' as const, options: terms.value, placeholder: 'Whole year' },
])

definePageMeta({
  role: [Role.ACCOUNTANT, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN]
})
</script>
