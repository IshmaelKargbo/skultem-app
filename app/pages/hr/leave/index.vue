<template>
    <div class="space-y-3 px-4 md:px-6">
        <Heading :title="isAdmin ? 'Leave Management' : 'My Leave Requests'"
            :subtitle="isAdmin ? 'Track and manage employee leave requests.' : 'Submit and track your own leave requests.'">
            <div class="flex justify-end"><GuideButton :key="guideTopic" :guide="guideTopic" /><HelpButton :topic="guideTopic" /></div>
            <UButton data-guide="leave-new" icon="i-lucide-plus" to="/hr/leave/add" label="New Request" />
        </Heading>

        <HrSectionNav />

        <!-- Summary Cards - admin only -->
        <div data-guide="leave-stats" v-if="isAdmin" class="grid gap-4 grid-cols-2 md:grid-cols-4">
            <Metric
                :record="{ icon: 'i-lucide-file-text', label: 'Total Requests', value: summary?.total ?? 0, isReady: !!summary, color: 'primary' }" />
            <Metric
                :record="{ icon: 'i-lucide-clock-3', label: 'Pending', value: summary?.pending ?? 0, isReady: !!summary, color: 'warning' }" />
            <Metric
                :record="{ icon: 'i-lucide-check-circle', label: 'Approved', value: summary?.approved ?? 0, isReady: !!summary, color: 'success' }" />
            <Metric
                :record="{ icon: 'i-lucide-x-circle', label: 'Rejected', value: summary?.rejected ?? 0, isReady: !!summary, color: 'error' }" />
        </div>

        <UAlert v-if="error" color="error" variant="soft" icon="i-lucide-alert-circle"
            title="Couldn't load leave requests" :description="error" />

        <!-- Filters - admin only -->
        <UCard data-guide="leave-list">
            <template v-if="isAdmin" #header>
                <div data-guide="leave-filters" class="flex gap-3">
                    <div class="flex gap-3 flex-1">
                        <UInput v-model="search" icon="i-lucide-search" placeholder="Search employee..."
                            class="md:col-span-2" />
                        <USelect v-model="status" :items="statusOptions" value-key="value" placeholder="Status" />
                        <USelect :model-value="type || undefined" @update:model-value="type = $event ?? ''" :items="typeOptions" value-key="value" placeholder="Leave Type" />
                    </div>
                    <div>
                        <UButton :icon="DELETE_ICON" variant="outline" color="error" label="Clear"
                            :disabled="!hasActiveFilters" @click="resetFilters" />
                    </div>
                </div>
            </template>
            <div>

                <!-- Loading -->
                <div v-if="loading" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <USkeleton v-for="i in 6" :key="i" class="h-56 w-full rounded-xl" />
                </div>
                <div v-else-if="records.length" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <UCard v-for="request in records" :key="request.id" role="button" tabindex="0"
                        class="cursor-pointer transition-colors hover:ring-primary/40"
                        @click="openRequest(request)" @keydown.enter="openRequest(request)">
                        <div class="space-y-4">

                            <div class="flex flex-col items-center justify-center gap-3">
                                <UAvatar size="xl" :src="request.teacher?.user?.photo || undefined"
                                    :alt="teacherName(request.teacher)" loading="lazy" />
                                <div>
                                    <h3 class="text-center font-semibold">{{ teacherName(request.teacher) }}</h3>
                                    <p class="text-center text-xs text-muted">{{ request.teacher?.staffId }}</p>
                                </div>
                            </div>

                            <div class="space-y-2 text-sm">
                                <div class="flex items-center justify-between">
                                    <span class="text-muted">Leave Type</span>
                                    <span class="font-medium">{{ leaveTypeLabel(request.type) }}</span>
                                </div>
                                <div class="flex items-center justify-between">
                                    <span class="text-muted">Duration</span>
                                    <span class="font-medium">{{ request.durationDays }} Day{{ request.durationDays ===
                                        1 ?
                                        '' :
                                        's'
                                        }}</span>
                                </div>
                                <div class="flex items-center justify-between">
                                    <span class="text-muted">Dates</span>
                                    <span class="font-medium">{{ formatDate(request.startDate) }} - {{
                                        formatDate(request.endDate)
                                        }}</span>
                                </div>
                            </div>

                            <UBadge :color="leaveStatusColor(request.status)" size="lg" variant="soft"
                                class="w-full items-center justify-center">
                                {{ clean(request.status) }}
                            </UBadge>

                        </div>
                    </UCard>
                </div>


                <div v-else-if="!failed" class="flex flex-col items-center gap-3 text-center">
                    <UIcon name="i-lucide-calendar-x" class="text-4xl text-muted" />
                    <h3 class="font-semibold">No leave requests yet</h3>
                    <p class="text-sm text-muted">{{ isAdmin ? 'No requests match your filters.' : NoLeave }}</p>
                    <UButton size="sm" icon="i-lucide-plus" to="/hr/leave/add">New Request</UButton>
                </div>
            </div>
            <div ref="sentinel">
                <InfiniteListEnd :loading="loading" :loading-more="loadingMore" :failed="failed" :shown="records.length"
                    :total="meta?.total" noun="leave requests" :error="listError" @retry="loadMore" />
            </div>
        </UCard>
    </div>
</template>

<script setup lang="ts">
const { can } = useAuth()
const isAdmin = computed(() => can([Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL]))
const guideTopic = computed(() => (isAdmin.value ? 'admin-leave' : 'staff-leave'))

const store = useLeaveStore()
const { summary, error } = storeToRefs(store)

const route = useRoute()
const router = useRouter()
const NoLeave = 'You have not submitted any leave requests.'

const statusOptions = [
    { label: 'Pending', value: 'PENDING' },
    { label: 'Approved', value: 'APPROVED' },
    { label: 'Rejected', value: 'REJECTED' },
]

const typeOptions = LEAVE_TYPE_OPTIONS

const search = ref(String(route.query.search ?? ''))
const status = ref(String(route.query.status ?? ''))
const type = ref<LeaveType | ''>((route.query.type as LeaveType | undefined) ?? '')

const hasActiveFilters = computed(() => !!search.value || !!status.value || !!type.value)

function resetFilters() {
    search.value = ''
    status.value = ''
    type.value = ''
}

// A card opens the request; approving and rejecting are on its page.
function openRequest(request: LeaveRequest) {
    navigateTo(`/hr/leave/${request.id}`)
}

function teacherName(teacher?: Teacher) {
    if (!teacher) return ''
    return `${teacher.user?.givenNames || ''} ${teacher.user?.familyName || ''}`.trim()
}

function leaveTypeLabel(value: LeaveType) {
    return LEAVE_TYPE_OPTIONS.find(o => o.value === value)?.label || clean(value)
}

// One scrolling list: the next requests load as the end comes into view. Admins see everyone's (filtered), staff
// their own.
const { items: records, meta, loading, loadingMore, failed, error: listError, sentinel, reload, loadMore } =
    useInfiniteList<LeaveRequest>((page, size) => (isAdmin.value
        ? LeaveApi().list(page, size, { search: search.value, status: status.value, type: type.value })
        : LeaveApi().listMine(page, size)) as any, { size: 18 })

let searchTimeout: ReturnType<typeof setTimeout>
watch([search, status, type], () => {
    clearTimeout(searchTimeout)
    searchTimeout = setTimeout(() => {
        const { page: _page, ...rest } = route.query
        router.replace({ query: { ...rest, search: search.value || undefined, status: status.value || undefined, type: type.value || undefined } })
        reload()
    }, 300)
})


onMounted(() => {
    useAppStore().setTitle(isAdmin.value ? 'Leave Management' : 'My Leave Requests')
    useAppStore().setBack('/hr')
    document.title = 'Leave Management | Skultem'

    // Old links may still carry ?page=; the list starts at the top now.
    if (route.query.page) {
        const { page: _page, ...rest } = route.query
        router.replace({ query: rest })
    }
    reload()
    if (isAdmin.value) store.fetchSummary()
})

onBeforeUnmount(() => clearTimeout(searchTimeout))

definePageMeta({
    role: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.TEACHER, Role.ACCOUNTANT, Role.LIBRARIAN, Role.NURSE, Role.EXAM_OFFICER, Role.PRINCIPAL, Role.SUPER_ADMIN]
})
</script>
