<template>
  <UCard
    :ui="embedded ? {
      root: 'ring-0 shadow-none rounded-none bg-transparent border-t border-gray-200 dark:border-gray-800',
      body: 'sm:p-0 p-0',
    } : {
      body: 'sm:p-0 p-0',
    }"
  >
    <template #header>
      <div class="flex justify-between items-center">
        <p>Payment History</p>
        <UBadge variant="outline" :label="`${meta?.total || 0} Payment(s)`" />
      </div>
    </template>
    
    <div v-if="!student" class="p-5">
      <div
        class="border border-dashed flex justify-center flex-col items-center rounded-2xl space-y-5 p-10 h-56 w-full border-blue-300 dark:border-gray-700"
      >
        <UIcon
          class="text-5xl text-gray-300 dark:text-gray-500"
          name="hugeicons:folder-details"
        />
        <p class="text-gray-500 dark:text-gray-400">
          Select a student to view payment history.
        </p>
      </div>
    </div>

    <div v-else class="space-y-4">
      <div v-if="isLoading" class="space-y-3">
        <div class="md:hidden">
          <div v-for="n in 3" :key="n" class="border-b px-4 py-3 border-gray-200 last:border-0">
            <div class="flex items-center justify-between">
              <div class="space-y-2">
                <USkeleton class="h-4 w-32" />
                <USkeleton class="h-3 w-24" />
              </div>
              <div class="space-y-2">
                <div class="flex justify-end">
                  <USkeleton class="h-4 w-16" />
                </div>
                <div class="flex justify-end gap-1">
                  <USkeleton class="h-6 w-6 rounded" />
                  <USkeleton class="h-6 w-6 rounded" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="hidden md:block">
          <UTable :columns="columns" :data="[]" :loading="true" />
        </div>
      </div>

      <div v-else-if="records.length === 0" class="p-3">
        <div
          class="text-mute border-2 border-dashed border-gray-100 rounded-xl dark:border-gray-800 flex h-40 w-full justify-center items-center"
        >
          No payments found
        </div>
      </div>

      <div v-else>
        <div class="md:hidden">
          <div
            v-for="item in records"
            :key="item.id"
            role="button"
            tabindex="0"
            class="cursor-pointer border-b px-4 py-3 border-gray-200 last:border-0"
            @click="openPayment(item)"
            @keydown.enter="openPayment(item)"
          >
            <div class="flex items-center justify-between">
              <div class="min-w-0 space-y-1">
                <h3 class="truncate text-sm font-semibold">
                  {{ paymentMethods[item.paymentMethod]?.label || item.paymentMethod }}
                </h3>
                <div class="flex space-x-2 items-center text-xs text-muted">
                  <p class="truncate">{{ item.referenceNo || "-" }}</p>
                  <p>·</p>
                  <p>{{ formatDateTime(item.paidAt) || "-" }}</p>
                </div>
              </div>

              <div class="space-y-1 text-right">
                <p class="text-sm font-bold text-info">
                  {{ format(item.amount || 0) }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div class="hidden md:block">
          <UTable :columns="columns" :data="records" :loading="isLoading" :ui="{ tr: 'cursor-pointer' }"
            @select="(_e: Event, row: any) => openPayment(row.original)">
            <template #empty>
              <div class="flex flex-col items-center gap-2 py-10">
                <UIcon name="ph:books-light" class="text-4xl text-gray-400" />
                <p class="text-gray-500">No ledger record found.</p>
              </div>
            </template>
            <template #student-cell="{ row }">
              <div class="flex space-x-3 items-center">
                <div>
                  <UAvatar
                    :src="row.original.photo"
                    :alt="row.original.student"
                    loading="lazy"
                  />
                </div>
                <div class="space-y-0.5">
                  <p>{{ row.original.student }}</p>
                  <p class="text-xs text-muted">
                    {{ formatDateTime(row.original.createdAt) }}
                  </p>
                </div>
              </div>
            </template>
            <template #paymentMethod-cell="{ row }">
              <UBadge
                variant="outline"
                :color="paymentMethods[row.original.paymentMethod]?.color"
                :label="` - ${paymentMethods[row.original.paymentMethod]?.label ?? row.original.paymentMethod}`"
                :icon="paymentMethods[row.original.paymentMethod]?.icon"
              />
            </template>
            <template #amount-cell="{ row }">
              <p class="font-semibold">{{ format(row.original.amount || 0) }}</p>
            </template>
            <template #referenceNo-cell="{ row }">
              <p class="font-medium">{{ row.original.referenceNo || "-" }}</p>
            </template>
            <template #loading>
              <TableLoading :size="columns.length" />
            </template>
          </UTable>
        </div>
      </div>
    </div>

    <ReceiptViewer ref="receiptViewer" />

    <!-- A payment row opens this: what it was, and what can be done with it. -->
    <UModal v-model:open="detailOpen">
      <template #content>
        <UCard v-if="detail">
          <template #header>
            <div class="flex items-center justify-between gap-3">
              <h3 class="text-lg font-semibold">Payment</h3>
              <UButton icon="i-lucide-x" variant="ghost" color="neutral" size="sm" aria-label="Close"
                @click="detailOpen = false" />
            </div>
          </template>
          <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt class="text-muted">Amount</dt>
            <dd class="font-semibold">{{ format(detail.amount || 0) }}</dd>
            <template v-if="detail.fee">
              <dt class="text-muted">Fee</dt>
              <dd>{{ detail.fee }}<span v-if="detail.term" class="text-muted"> ({{ detail.term }})</span></dd>
            </template>
            <dt class="text-muted">Method</dt>
            <dd>{{ paymentMethods[detail.paymentMethod]?.label || detail.paymentMethod }}</dd>
            <dt class="text-muted">Receipt</dt>
            <dd>{{ detail.referenceNo || "-" }}</dd>
            <template v-if="detail.externalReference">
              <dt class="text-muted">Reference</dt>
              <dd>{{ detail.externalReference }}</dd>
            </template>
            <dt class="text-muted">Paid</dt>
            <dd>{{ formatDateTime(detail.paidAt) || "-" }}</dd>
          </dl>
          <template #footer>
            <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
              <UButton label="View receipt" icon="i-lucide-eye" variant="soft" color="neutral"
                @click="receiptViewer?.view(detail.referenceNo)" />
              <UButton label="Download receipt" icon="i-lucide-download" variant="soft" color="neutral"
                @click="receiptViewer?.download(detail.referenceNo)" />
              <UButton v-if="canReverse" class="sm:ml-auto" label="Reverse payment" icon="i-lucide-undo-2"
                color="error" variant="soft" @click="detailOpen = false; askReverse(detail)" />
            </div>
          </template>
        </UCard>
      </template>
    </UModal>

    <UModal v-model:open="reverseOpen">
      <template #content>
        <UCard>
          <template #header>
            <h3 class="text-lg font-semibold">Reverse payment</h3>
          </template>
          <div v-if="reversing" class="space-y-4">
            <div class="rounded-md border border-default p-3 text-sm">
              <p class="font-semibold">{{ format(reversing.amount || 0) }} · {{ reversing.fee }} ({{ reversing.term }})</p>
              <p class="text-muted">
                {{ paymentMethods[reversing.paymentMethod]?.label || reversing.paymentMethod }} ·
                receipt {{ reversing.referenceNo || '-' }} · {{ formatDateTime(reversing.paidAt) }}
              </p>
            </div>
            <UAlert color="warning" variant="soft" icon="ph:warning"
              description="Use this when the payment was recorded by mistake. The fee will be owed again, the receipt will no longer count, and the cashbook gets a matching correction. This can't be undone - if the amount was just wrong, reverse it and record the right amount." />
            <UFormField label="Why is it being reversed?" required>
              <UTextarea v-model="reason" class="w-full" :rows="2" placeholder="e.g. Recorded for the wrong student - they have not paid" />
            </UFormField>
          </div>
          <template #footer>
            <div class="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <UButton label="Cancel" variant="soft" @click="reverseOpen = false" />
              <UButton label="Reverse payment" color="error" :loading="reverseLoading"
                :disabled="reverseLoading || reason.trim().length < 3" @click="confirmReverse" />
            </div>
          </template>
        </UCard>
      </template>
    </UModal>

    <template #footer>
      <div class="flex justify-between items-center">
        <Showing :meta="meta" />
        <UPagination
          v-if="meta && !isLoading"
          size="sm"
          v-model:page="page"
          :page-size="meta.size"
          :items-per-page="meta.size"
          :total="meta.total"
          show-edges
        />
      </div>
    </template>
  </UCard>
</template>

<script setup lang="ts">
const view = ref<"table" | "card">("table");
const props = defineProps<{
  student: Student | null | undefined;
  embedded?: boolean;
}>();

const store = useStudentStore();
const { format } = useMoney();
const isLoading = ref(false);
const receiptViewer = ref();

const page = ref(1);

const columns = [
  {
    accessorKey: "paidAt",
    header: "Date",
    cell: ({ row }: any) => formatDateTime(row.original.paidAt) || "-",
  },
  {
    accessorKey: "amount",
    header: "Amount",
  },
  {
    accessorKey: "paymentMethod",
    header: "Method",
  },
  {
    accessorKey: "referenceNo",
    header: "Reference No",
    cell: ({ row }: any) => row.original.referenceNo || "-",
  },
];

const emit = defineEmits<{ reversed: [] }>();
const { can } = useAuth();
const { error: toastError, success: toastSuccess } = useNotify();
// Same roles as the backend.
const canReverse = computed(() => can([Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN, Role.PROPRIETOR, Role.ACCOUNTANT]));
const reverseOpen = ref(false);
const reverseLoading = ref(false);
const reversing = ref<any>(null);
const reason = ref("");

// A payment row opens its details, with View receipt, Download receipt and (for the roles allowed to) Reverse.
const detailOpen = ref(false);
const detail = ref<any>(null);
function openPayment(item: any) {
  detail.value = item;
  detailOpen.value = true;
}

function askReverse(item: any) {
  reversing.value = item;
  reason.value = "";
  reverseOpen.value = true;
}

async function confirmReverse() {
  if (!props.student || !reversing.value) return;
  reverseLoading.value = true;
  try {
    const res = await StudentApi().reversePayment(props.student.id, reversing.value.id, reason.value.trim());
    if (res) {
      toastSuccess(res.hadSupplies
        ? `${res.message}. Materials handed out for this fee were not taken back - adjust them in Supplies if needed.`
        : res.message);
      reverseOpen.value = false;
      await fetchPayments();
      emit("reversed");
    }
  } catch (err: any) {
    toastError(err?.message || "Could not reverse the payment");
  } finally {
    reverseLoading.value = false;
  }
}

const records = ref<FeePayment[]>([]);
const meta = ref<Meta>();
const size = ref(6);

const fetchPayments = async () => {
  if (!props.student) return;
  isLoading.value = true;
  try {
    const res = await store.getPaymentHistoryByStudent(
      props.student.id,
      page.value,
      size.value
    );

    records.value = res?.records || [];
    meta.value = res?.meta;
  } finally {
    isLoading.value = false;
  }
};

watch(
  () => [props.student?.id, page.value],
  async ([studentId, currentPage]) => {
    if (!studentId) return;
    await fetchPayments();
  },
  { immediate: true }
);

watch(
  () => props.student?.id,
  () => {
    page.value = 1;
    records.value = [];
    meta.value = undefined;
  }
);
</script>
