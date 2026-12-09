<template>
  <UCard>
    <div class="space-y-1">
      <p class="text-xs text-mute">Fee Collection Rate</p>
      <div v-if="!data" class="animate-pulse space-y-2">
        <div class="h-7 w-32 rounded bg-gray-200 dark:bg-gray-800" />
        <div class="h-4 w-24 rounded bg-gray-200 dark:bg-gray-800" />
      </div>
      <template v-else>
        <div class="flex items-center justify-between">
          <p class="text-2xl font-semibold">{{ data.summary.collectionRate }}%</p>
          <UBadge :icon="FEE_STRUCTURE_ICON" variant="subtle" size="xl" class="p-1.5"
            :color="data.summary.collectionRate >= 75 ? 'success' : data.summary.collectionRate >= 40 ? 'warning' : 'error'" />
        </div>
        <p class="text-xs text-muted">{{ format(data.summary.collected) }} of {{ format(data.summary.expected) }} collected</p>
      </template>
    </div>
  </UCard>
</template>

<script setup lang="ts">
// This year's school fees, net of discounts - the same figure as the Reports section (useFinancialOverview).
const { format } = useMoney()
const { data, load } = useFinancialOverview()
onMounted(() => load())
</script>
