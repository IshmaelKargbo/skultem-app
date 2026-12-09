<template>
    <div class="grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-4">
        <Metric :record="{
            label: 'Expected', value: format(report?.expected || 0), icon: 'i-lucide-file-text', color: 'neutral',
            subtle: `Charged to ${report?.students || 0} student${report?.students === 1 ? '' : 's'}`,
            isReady: !loadingReport
        }" />
        <Metric :record="{
            label: 'Collected', value: format(report?.collected || 0), icon: 'i-lucide-circle-check', color: 'success',
            subtle: `${report?.collectionRate || 0}% of expected`, isReady: !loadingReport
        }" />
        <Metric :record="{
            label: 'Outstanding', value: format(report?.outstanding || 0), icon: 'i-lucide-clock', color: 'warning',
            subtle: `${report?.studentsOwing || 0} student${report?.studentsOwing === 1 ? '' : 's'} still to pay`,
            isReady: !loadingReport
        }" />
        <Metric :record="{
            label: 'Paid in Full', value: String(report?.studentsPaid || 0), icon: 'i-lucide-badge-check', color: 'info',
            subtle: report?.discounts ? `${format(report.discounts)} in discounts` : 'Students with nothing left to pay',
            isReady: !loadingReport
        }" />
    </div>
</template>

<script setup lang="ts">
// The platform fee's totals for the same filters as the entries list below (they're kept in the address).
const route = useRoute()
const store = usePlatformFeeStore()
const { report, loadingReport } = storeToRefs(store)
const { format } = useMoney()

function load() {
    const q = route.query
    return store.fetchReport({
        search: (q.search as string) || undefined,
        classId: (q.classId as string) || undefined,
        type: (q.type as string) || undefined,
        termId: (q.termId as string) || undefined
    })
}

watch(() => [route.query.search, route.query.classId, route.query.type, route.query.termId], load)
onMounted(load)
</script>
