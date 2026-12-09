<template>
  <UCard>
    <div class="space-y-1">
      <p class="text-xs text-mute">Outstanding Fees</p>
      <div v-if="!data" class="animate-pulse space-y-2">
        <div class="h-7 w-32 rounded bg-gray-200 dark:bg-gray-800" />
        <div class="h-4 w-24 rounded bg-gray-200 dark:bg-gray-800" />
      </div>
      <template v-else>
        <div class="flex items-center justify-between">
          <p class="text-xl font-semibold md:text-2xl">{{ format(data.summary.outstanding) }}</p>
          <UBadge :icon="FEE_STRUCTURE_ICON" variant="subtle" size="xl" class="p-1.5" color="error" />
        </div>
        <p class="text-xs text-muted">
          Owed by {{ data.summary.studentsOwing }} student{{ data.summary.studentsOwing === 1 ? '' : 's' }}
        </p>
      </template>
    </div>
  </UCard>
</template>

<script setup lang="ts">
// This year's school fees still owed, net of discounts (part-paid fees count only what is left).
const { format } = useMoney()
const { data, load } = useFinancialOverview()
onMounted(() => load())
</script>
