<template>
  <div class="space-y-3 px-4 md:px-6">
    <FeeReportSectionNav />

    <Heading title="Payment Methods" subtitle="How the school's fees are being collected.">
      <UButton icon="i-lucide-download" color="primary" class="justify-center" :loading="downloading"
        :disabled="!summary" @click="downloadPdf">
        Export PDF
      </UButton>
    </Heading>

    <FilterBar :model-value="filters" :fields="filterFields" title="Filter payment methods"
      description="A date range takes over from the term" @update:model-value="Object.assign(filters, $event)" />

    <UCard v-if="loading">
      <div class="space-y-3">
        <USkeleton class="h-8 w-64" />
        <USkeleton v-for="i in 4" :key="i" class="h-8 w-full" />
      </div>
    </UCard>

    <template v-else-if="summary && summary.methods.length">
      <div id="payment-methods-preview" class="rounded-lg bg-white text-gray-900 px-2">
        <div class="mb-4 border-b-4 border-primary-500 pb-5 pt-6 text-center sm:pt-8">
          <img v-if="logoSrc" :src="logoSrc" class="mx-auto size-40 object-contain" alt="School logo">
          <h2 class="text-xl font-black tracking-wide">{{ schoolName }}</h2>
          <p class="mt-1 text-sm font-semibold text-gray-600">Payment Method Summary</p>
          <div class="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-gray-500">
            <template v-if="summary.byDates">
              <span>Payments received {{ summary.from ? formatDate(summary.from) : 'up' }} to {{ summary.to ? formatDate(summary.to) : 'today' }}</span>
            </template>
            <template v-else>
              <span>Academic Year: {{ summary.academicYearName || '—' }}</span>
              <span>Term: {{ summary.termName || 'Whole Year' }}</span>
              <span>Payments toward these fees, whenever made</span>
            </template>
          </div>
        </div>

        <div class="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div class="rounded-xl bg-primary-50 p-3 text-center">
            <p class="text-xs text-gray-500">Total Collected</p>
            <p class="text-lg font-bold text-primary-600">{{ format(summary.totalCollected) }}</p>
          </div>
          <div class="rounded-xl bg-primary-50 p-3 text-center">
            <p class="text-xs text-gray-500">Payments</p>
            <p class="text-lg font-bold text-primary-600">{{ summary.paymentCount }}</p>
          </div>
          <div class="rounded-xl bg-primary-50 p-3 text-center">
            <p class="text-xs text-gray-500">Students Who Paid</p>
            <p class="text-lg font-bold text-primary-600">{{ summary.studentCount }}</p>
          </div>
          <div class="rounded-xl bg-primary-50 p-3 text-center">
            <p class="text-xs text-gray-500">Average Payment</p>
            <p class="text-lg font-bold text-primary-600">{{ format(summary.paymentCount ? summary.totalCollected / summary.paymentCount : 0) }}</p>
          </div>
        </div>

        <FeeReportInsightSection title="Key Insights" :items="insights" />

        <div class="overflow-x-auto">
          <table class="w-full min-w-max border-collapse text-sm">
            <thead>
              <tr class="bg-gray-50">
                <th class="border border-gray-200 p-2.5 text-left font-semibold">Method</th>
                <th class="border border-gray-200 p-2.5 text-right font-semibold">Amount</th>
                <th class="border border-gray-200 p-2.5 text-center font-semibold">Payments</th>
                <th class="border border-gray-200 p-2.5 text-right font-semibold">Average</th>
                <th class="border border-gray-200 p-2.5 text-center font-semibold">% of Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="m in summary.methods" :key="m.method">
                <td class="border border-gray-200 p-2.5">{{ parsePaymentMethod[m.method] || m.method }}</td>
                <td class="border border-gray-200 p-2.5 text-right font-semibold">{{ format(m.amount) }}</td>
                <td class="border border-gray-200 p-2.5 text-center">{{ m.transactionCount }}</td>
                <td class="border border-gray-200 p-2.5 text-right">{{ format(m.transactionCount ? m.amount / m.transactionCount : 0) }}</td>
                <td class="border border-gray-200 p-2.5 text-center">{{ m.percentage }}%</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="bg-gray-50 font-semibold">
                <td class="border border-gray-200 p-2.5">Total</td>
                <td class="border border-gray-200 p-2.5 text-right">{{ format(summary.totalCollected) }}</td>
                <td class="border border-gray-200 p-2.5 text-center">{{ summary.paymentCount }}</td>
                <td class="border border-gray-200 p-2.5 text-right">{{ format(summary.paymentCount ? summary.totalCollected / summary.paymentCount : 0) }}</td>
                <td class="border border-gray-200 p-2.5 text-center">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <template v-if="summary.byMonth.length > 1">
          <p class="mb-2 mt-6 text-sm font-semibold text-gray-700">Month by Month</p>
          <div class="overflow-x-auto">
            <table class="w-full min-w-max border-collapse text-sm">
              <thead>
                <tr class="bg-gray-50">
                  <th class="border border-gray-200 p-2.5 text-left font-semibold">Month</th>
                  <th class="border border-gray-200 p-2.5 text-right font-semibold">Cash</th>
                  <th class="border border-gray-200 p-2.5 text-right font-semibold">Bank</th>
                  <th class="border border-gray-200 p-2.5 text-right font-semibold">Mobile Money</th>
                  <th class="border border-gray-200 p-2.5 text-right font-semibold">Total</th>
                  <th class="border border-gray-200 p-2.5 text-center font-semibold">Not Cash</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="m in summary.byMonth" :key="m.month">
                  <td class="border border-gray-200 p-2.5">{{ m.label }}</td>
                  <td class="border border-gray-200 p-2.5 text-right">{{ format(m.cash) }}</td>
                  <td class="border border-gray-200 p-2.5 text-right">{{ format(m.bank) }}</td>
                  <td class="border border-gray-200 p-2.5 text-right">{{ format(m.mobileMoney) }}</td>
                  <td class="border border-gray-200 p-2.5 text-right font-semibold">{{ format(m.total) }}</td>
                  <td class="border border-gray-200 p-2.5 text-center">{{ pct(m.bank + m.mobileMoney, m.total) }}%</td>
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
        <UIcon name="i-lucide-wallet" class="mb-3 size-10 text-muted" />
        <p class="text-sm font-medium text-highlighted">No payments collected in this period.</p>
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
  from: '',
  to: '',
})

const downloading = ref(false)

const academicYears = computed(() => academicYearStore.list)
const terms = computed(() => termStore.records.map(t => ({ label: t.name, value: t.id })))

// An explicit date range takes over from year/term (matches the backend's own precedence) - the
// year/term selects are disabled rather than hidden, so it's clear why they stopped applying.
const usingDateRange = computed(() => !!filters.from || !!filters.to)

const summary = computed(() => store.paymentMethods)
const loading = computed(() => store.loading)

const generatedDate = computed(() => new Date().toLocaleDateString())
const schoolName = computed(() => school.value?.name || 'Skultem')
const { logoSrc, loadLogo, ready: logoReady } = useReportLogo()

const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0)

// Plain derivations of the report on the page.
const insights = computed(() => {
  const s = summary.value
  if (!s || !s.methods.length) return []
  const list: { text: string, color: string }[] = []
  const top = s.methods[0]!
  list.push({ text: `${parsePaymentMethod[top.method] || top.method} is how most fees come in: ${top.percentage}% of everything collected.`, color: 'info' })
  const cash = s.methods.find((m: any) => m.method === 'CASH')
  if (cash && cash.percentage >= 60) {
    list.push({ text: `${cash.percentage}% was paid in cash. Count the cash against Daily Collection each day, and bank it promptly.`, color: 'warning' })
  }
  const months = s.byMonth ?? []
  if (months.length >= 2) {
    const first = months[0]!, last = months[months.length - 1]!
    const was = pct(first.bank + first.mobileMoney, first.total), now = pct(last.bank + last.mobileMoney, last.total)
    if (Math.abs(now - was) >= 10) {
      list.push({ text: `Payments not in cash went from ${was}% in ${first.label} to ${now}% in ${last.label}.`, color: now > was ? 'success' : 'warning' })
    }
  }
  return list
})

function sanitizeFilename(value: string) {
  return String(value).replace(/[^a-z0-9-_]/gi, '-')
}

async function loadSummary() {
  await store.fetchPaymentMethods(filters.academicYearId || undefined, filters.termId || undefined,
    filters.from || undefined, filters.to || undefined)
}

async function downloadPdf() {
  if (!summary.value) return
  downloading.value = true
  try {
    await logoReady() // the print-safe logo must be in before the PDF is drawn
    const { $generatePdf } = useNuxtApp()
    await $generatePdf('#payment-methods-preview', 'payment-methods')
    success('Report downloaded')
  } catch (err: any) {
    toastError(err?.message || 'Failed to generate PDF')
  } finally {
    downloading.value = false
  }
}

watch(() => [filters.academicYearId, filters.termId, filters.from, filters.to], loadSummary)

// The year picked at the top of the app: follow it, starting the term again (terms belong to a year).
watch(() => academicYearStore.viewingYearId, async (id) => {
  if (!id || id === filters.academicYearId) return
  filters.termId = ''
  await termStore.fetchAll(1, 100)
  filters.academicYearId = id
})

onMounted(async () => {
  loadLogo() // not awaited - fetches in the background, doesn't block the report's own data

  useAppStore().setTitle('Payment Methods')
  document.title = 'Payment Methods | Skultem'

  await academicYearStore.fetchAll(1, 100)
  filters.academicYearId = academicYearStore.viewingYearId || academicYearStore.activeYear?.id || ''

  await termStore.fetchAll(1, 100)
  await loadSummary()
})

const filterFields = computed(() => [
  { key: 'termId', label: 'Term', type: 'select' as const, options: terms.value,
    placeholder: usingDateRange.value ? 'Not used with dates' : 'Whole year', disabled: usingDateRange.value },
  { key: 'from', label: 'From', type: 'date' as const },
  { key: 'to', label: 'To', type: 'date' as const },
])

definePageMeta({
  role: [Role.ACCOUNTANT, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN]
})
</script>
