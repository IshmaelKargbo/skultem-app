<template>
    <div class="space-y-4">
        <!-- The period, and the downloads built from the same figures as the page -->
        <div v-if="!selected" class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <p class="text-sm text-muted">
                    <template v-if="data">
                        {{ data.academicYearName }}<template v-if="data.termName"> · {{ data.termName }}</template>
                        · {{ formatDate(data.from) }} – {{ formatDate(data.to) }}
                    </template>
                    <USkeleton v-else class="h-4 w-64" />
                </p>
            </div>
            <div class="flex gap-2">
                <USelectMenu data-guide="fr-filters" v-model="termId" value-key="value" :items="terms"
                    :search-input="false" icon="i-lucide-calendar-range" class="w-full sm:w-48" />
                <UDropdownMenu data-guide="fr-downloads" :items="downloadItems" :content="{ align: 'end' }">
                    <UButton icon="i-lucide-download" label="Download" color="neutral" variant="outline"
                        trailing-icon="i-lucide-chevron-down" :disabled="!data" />
                </UDropdownMenu>
            </div>
        </div>

        <!-- The headline figures, the same on every tab -->
        <div v-if="!selected" class="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Metric :record="{ label: 'Expected fees', icon: STUDENT_FEES_ICON, color: 'primary', isReady: !!data && !loading,
                value: data ? format(data.summary.expected) : '-',
                subtle: data ? `${data.summary.students} student${data.summary.students === 1 ? '' : 's'}, net of discounts` : undefined }" />
            <Metric :record="{ label: 'Collected', icon: PAYMENT_ICON, color: 'success', isReady: !!data && !loading,
                value: data ? format(data.summary.collected) : '-',
                subtle: data ? `${data.summary.collectionRate}% of expected` : undefined }" />
            <Metric :record="{ label: 'Outstanding', icon: 'i-lucide-hourglass', color: 'error', isReady: !!data && !loading,
                value: data ? format(data.summary.outstanding) : '-',
                subtle: data ? `${data.summary.studentsOwing} student${data.summary.studentsOwing === 1 ? '' : 's'} still owe` : undefined }" />
            <Metric v-if="!data || data.costsIncluded" :record="{ label: 'Net (income less costs)', icon: TOTAL_PROFIT,
                color: data && data.summary.net < 0 ? 'error' : 'info', isReady: !!data && !loading,
                value: data ? format(data.summary.net) : '-',
                subtle: data ? `${format(data.summary.totalIncome)} in · ${format(data.summary.totalCosts)} out` : undefined }" />
            <Metric v-else :record="{ label: 'Fee income', icon: TOTAL_REVENUE, color: 'info', isReady: !loading,
                value: format(data.summary.feeIncome), subtle: 'Your sections only' }" />
        </div>

        <UAlert v-if="!selected && failed" color="error" variant="subtle" icon="i-lucide-triangle-alert" :title="failed"
            :actions="[{ label: 'Try again', onClick: () => load(true) }]" />

        <div data-guide="fr-tabs">
            <TabMobile class="md:hidden" :tabs="tabs" />
            <Tab class="hidden md:flex" :tabs="tabs" />
        </div>

        <TransactionFilters v-if="selected" data-guide="fr-filters" :selected="selected" :emit-only="emitOnly" />
    </div>
</template>

<script setup lang="ts">
// The Reports section's header: the period and term, the headline figures, downloads and the tabs. The overview
// tabs share one report (useFinancialOverview); Payment History passes `selected` and gets its own filter bar instead.
const { selected = undefined, emitOnly = true } = defineProps<{
    selected?: ReportSelectPayload
    emitOnly?: boolean
}>()

const { format } = useMoney()
const { data, loading, failed, termId, terms, load } = useFinancialOverview()

const tabs = [
    { label: 'Revenue', to: '/analytics/financial-reports', exact: true },
    { label: 'Outstanding Fees', to: '/analytics/financial-reports/outstanding' },
    { label: 'Expenses', to: '/analytics/financial-reports/expense' },
    { label: 'Payment History', to: '/analytics/financial-reports/history' },
    { label: 'Profit & Loss', to: '/analytics/financial-reports/profit-loss' }
]

// Every download is the figures on screen, for the same year and term.
function period() {
    const d = data.value!
    return [d.academicYearName, d.termName].filter(Boolean).join('-').replace(/[^a-z0-9-]/gi, '-')
}

const downloadItems = computed(() => [[
    {
        label: 'Fees by class', icon: REPORT_ICON, onSelect: () => {
            const d = data.value!
            downloadCsv(`fees-by-class-${period()}`, ['Class', 'Students', 'Students owing', 'Expected', 'Collected', 'Outstanding', 'Collection rate %'],
                d.byClass.map(c => [c.className, c.students, c.studentsOwing, c.expected, c.collected, c.outstanding, c.collectionRate]))
        }
    },
    {
        label: 'Fees by term', icon: IMPROVED_ICON, onSelect: () => {
            const d = data.value!
            downloadCsv(`fees-by-term-${period()}`, ['Term', 'Expected', 'Collected', 'Outstanding', 'Collection rate %'],
                d.byTerm.map(t => [t.termName ?? '', t.expected, t.collected, t.outstanding, t.collectionRate]))
        }
    },
    {
        label: 'Outstanding fees', icon: PAYMENT_ICON, onSelect: () => {
            const d = data.value!
            downloadCsv(`outstanding-fees-${period()}`, ['Class', 'Students owing', 'Outstanding'],
                d.byClass.filter(c => c.outstanding > 0).map(c => [c.className, c.studentsOwing, c.outstanding]))
        }
    }
], ...(data.value?.costsIncluded === false ? [] : [[
    {
        label: 'Profit & loss by month', icon: STUDENT_FEES_ICON, onSelect: () => {
            const d = data.value!
            downloadCsv(`profit-and-loss-${period()}`, ['Month', 'Fee income', 'Material sales', 'Expenses', 'Payroll', 'Net'],
                [...d.byMonth.map(m => [m.label, m.feeIncome, m.salesIncome, m.expenses, m.payroll, m.net]),
                ['Total', d.summary.feeIncome, d.summary.salesIncome, d.summary.expenses, d.summary.payroll, d.summary.net]])
        }
    },
    {
        label: 'Expenses by category', icon: 'i-lucide-receipt', onSelect: () => {
            const d = data.value!
            downloadCsv(`expenses-by-category-${period()}`, ['Category', 'Entries', 'Amount', 'Share %'],
                d.expensesByCategory.map(c => [c.category, c.count, c.amount, percentOf(c.amount, d.summary.expenses)]))
        }
    }
]])])

onMounted(() => {
    if (!selected) load()
})
</script>
