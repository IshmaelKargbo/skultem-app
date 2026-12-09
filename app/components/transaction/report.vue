<template>
  <div class="grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-4">
    <Metric v-for="metric in metrics" :key="metric.label" :record="metric" />
  </div>
</template>

<script setup lang="ts">
// The totals for the same year and filters as the list below (they're kept in the address), by what the entries
// are: the ledger also records fee charges and reversals, which aren't money in or out.
const route = useRoute()
const { format } = useMoney()
const isLoading = ref(true)
const summary = ref<Awaited<ReturnType<ReturnType<typeof TransactionApi>['summary']>>>()

const metrics = computed(() => {
  const s = summary.value
  return [
    {
      label: 'Money In', value: format(s?.moneyIn ?? 0), icon: CREDIT_ICON, color: 'success' as UiColor,
      subtle: s?.reversed ? `Fees and sales, less ${format(s.reversed)} reversed` : 'Fee payments and material sales',
      isReady: !isLoading.value
    },
    {
      label: 'Money Out', value: format(s?.moneyOut ?? 0), icon: DEBIT_ICON, color: 'error' as UiColor,
      subtle: 'Expenses and payroll', isReady: !isLoading.value
    },
    {
      label: 'Net', value: format(s?.net ?? 0), icon: NET_ICON, color: ((s?.net ?? 0) < 0 ? 'error' : 'info') as UiColor,
      subtle: 'Money in less money out', isReady: !isLoading.value
    },
    {
      label: 'Fees Charged', value: format(s?.feesCharged ?? 0), icon: STUDENT_FEES_ICON, color: 'neutral' as UiColor,
      subtle: "Put on students' accounts (not cash)", isReady: !isLoading.value
    }
  ]
})

let request = 0
async function fetchRecord() {
  const mine = ++request
  isLoading.value = true
  const q = route.query
  const res = await TransactionApi().summary({
    type: (q.type as string) || undefined,
    direction: (q.direction as string) || undefined,
    referenceType: (q.referenceType as string) || undefined,
    from: (q.from as string) || undefined,
    to: (q.to as string) || undefined
  }).catch(() => undefined)
  if (mine !== request) return
  summary.value = res
  isLoading.value = false
}

defineExpose({ fetchRecord })

// The list's filters live in the address; follow them (not the page number).
watch(() => [route.query.type, route.query.direction, route.query.referenceType, route.query.from, route.query.to],
  fetchRecord)
onMounted(fetchRecord)
</script>
