<template>
    <div class="grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-4">
        <Metric :record="{
            label: 'Fees Charged', value: format(report?.feesCharged || 0), icon: DEBIT_ICON, color: 'error',
            subtle: report?.discounts ? `Less ${format(report.discounts)} in discounts` : 'Put on students\' accounts',
            isReady: !isLoading
        }" />
        <Metric :record="{
            label: 'Paid', value: format(report?.payments || 0), icon: CREDIT_ICON, color: 'success',
            subtle: 'Payments received', isReady: !isLoading
        }" />
        <Metric :record="{
            label: 'Still Owed', value: format(report?.netBalance || 0), icon: NET_ICON,
            color: (report?.netBalance || 0) > 0 ? 'warning' : 'info',
            subtle: 'Charged less discounts and payments', isReady: !isLoading
        }" />
        <Metric :record="{
            label: 'Entries', value: String(report?.entries || 0), icon: 'i-lucide-list', color: 'neutral',
            subtle: `${report?.students || 0} student${report?.students === 1 ? '' : 's'}`, isReady: !isLoading
        }" />
    </div>
</template>

<script setup lang="ts">
// The school's own fees only - the platform fee has its own page (Transactions > Platform Fee). The totals follow
// the list's filters (kept in the address), so they always add up to the rows below.
const route = useRoute()
const isLoading = ref(true)
const store = useLedgerStore()
const { format } = useMoney()

type LedgerReportDTO = {
    totalDebit: number
    totalCredit: number
    netBalance: number
    feesCharged: number
    discounts: number
    payments: number
    refunds: number
    adjustments: number
    entries: number
    students: number
}

const report = ref<LedgerReportDTO>()

let request = 0
async function fetchRecord() {
    const mine = ++request
    isLoading.value = true
    const q = route.query
    const res = await store.caculateLedgerReport({
        search: (q.search as string) || undefined,
        classId: (q.classId as string) || undefined,
        type: (q.type as string) || undefined,
        termId: (q.termId as string) || undefined
    })
    if (mine !== request) return
    report.value = res
    isLoading.value = false
}

defineExpose({
    fetchRecord
})

watch(() => [route.query.search, route.query.classId, route.query.type, route.query.termId], fetchRecord)
onMounted(() => fetchRecord())
</script>
