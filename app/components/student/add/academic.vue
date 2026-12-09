<script lang="ts" setup>
import * as yup from 'yup'

// One optional subject a student can pick: the subject's id, with its teacher shown underneath.
type SubjectItem = { label: string; description?: string; value: string }

interface Group {
    id: string
    name: string
    subjects: SubjectItem[]
    select: number
}

const classSession = useClassSessionStore()
const subjectStore = useClassSubjectStore()

const { state } = defineProps<{
    state: {
        enrollmentType: string
        admissionDate: string
        classId: string
        admissionNumber: string
        previousSchool: string
        lastGradeCompleted: string
        coreSubjects?: string[]
        optionalSubjects?: Record<string, string | string[]>
    }
}>()

const emit = defineEmits<{
    next: [any]
    back: []
    // Live copy of the form for the enrollment draft autosave - fires on mount and on every edit.
    change: [any]
}>()

const form = reactive({
    enrollmentType: '',
    admissionDate: '',
    classId: '',
    admissionNumber: '',
    previousSchool: '',
    lastGradeCompleted: '',
    optionalSubjects: {} as Record<string, string[]>
})

const selectedCore = ref<string[]>([])
// Each group takes as many subjects as its "select" says, so every group holds a list of picks.
const selectedOptional = reactive<Record<string, string[]>>({})

// A draft saved before groups took several picks holds a single id (or '') per group.
const asList = (v: unknown): string[] => Array.isArray(v) ? v.filter(Boolean) as string[] : v ? [String(v)] : []

const picked = (group: Group) => selectedOptional[group.id] ?? []
const isFull = (group: Group) => picked(group).length >= group.select
// Once a group has all its picks, the rest are greyed out until one is un-ticked.
const checkItems = (group: Group) => group.subjects.map(s => ({ ...s, disabled: isFull(group) && !picked(group).includes(String(s.value)) }))
const pickOne = (group: Group, value: unknown) => { selectedOptional[group.id] = value ? [String(value)] : [] }

const coreSubjects = ref<ClassSubject[]>([])
const optionalGroups = ref<Group[]>([])

const isTransfer = computed(() =>
    form.enrollmentType === 'TRANSFER' || form.enrollmentType === 'RE_ENROLLMENT'
)

const schema = yup.object({
    enrollmentType: yup.string().required('Enrollment type is required'),

    admissionDate: yup
        .string()
        .required('Admission date is required')
        .test('not-future', 'Admission date cannot be in the future', value => {
            if (!value) return false
            const selected = new Date(value)
            const today = new Date()
            today.setHours(23, 59, 59, 999)
            return selected <= today
        }),

    classId: yup.string().required('Class is required'),

    admissionNumber: yup.string().required('Student ID is required'),

    previousSchool: yup.string().when('enrollmentType', {
        is: (val: string) => val === 'TRANSFER' || val === 'RE_ENROLLMENT',
        then: (s) => s.required('Previous school is required for transfer/re-enrolled students'),
        otherwise: (s) => s.optional()
    }),

    lastGradeCompleted: yup.string().when('enrollmentType', {
        is: (val: string) => val === 'TRANSFER' || val === 'RE_ENROLLMENT',
        then: (s) => s.required('Last grade completed is required for transfer/re-enrolled students'),
        otherwise: (s) => s.optional()
    }),

    optionalSubjects: yup
        .object()
        .test(
            'optional-subjects-validation',
            'Please select all required optional subjects',
            function (value: any) {
                for (const group of optionalGroups.value) {
                    const chosen = asList(value?.[group.id]).length
                    if (chosen !== group.select) {
                        return this.createError({
                            path: `optionalSubjects.${group.id}`,
                            message: group.select > 1
                                ? `Select ${group.select} subjects for ${group.name} (${chosen} chosen)`
                                : `Please select a subject for ${group.name}`
                        })
                    }
                }
                return true
            }
        )
})

const enrollmentTypes = [
    { label: 'New', value: 'NEW' },
    { label: 'Transfer', value: 'TRANSFER' },
    { label: 'Re-enrolled', value: 'RE_ENROLLMENT' },
    { label: 'Existing Student (New to System)', value: 'EXISTING' }
]

const classes = computed(() =>
    classSession.records.map((e: any) => ({
        label: parseClassSession(e),
        value: e.id
    }))
)

function splitSubjects(subjects: any[]) {
    const core: ClassSubject[] = []
    const map = new Map<string, Group>()

    for (const s of subjects) {
        const isGrouped = s.groupId && s.groupName !== 'N/A'

        if (!isGrouped) {
            core.push(s)
            continue
        }

        if (!map.has(s.groupId)) {
            map.set(s.groupId, {
                id: s.groupId,
                name: s.groupName,
                subjects: [],
                select: s.select
            })
        }

        map.get(s.groupId)!.subjects.push({
            label: s.subjectName,
            description: s.teacherName,
            value: s.subjectId
        })
    }

    return {
        core,
        groups: Array.from(map.values())
    }
}

async function fetchSubjects(classId: string) {
    if (!classId) return

    const clazz: any = classSession.records.find(e => e.id === classId)
    
    if (!clazz) return

    if (clazz.streamId) {
        const res = await subjectStore.fetchAllByClassAndStream(clazz.clazzId, clazz.streamId, 0, 0)
        const { core, groups } = splitSubjects(res)

        coreSubjects.value = core
        optionalGroups.value = groups

        for (const group of groups) {
            if (!selectedOptional[group.id]) {
                selectedOptional[group.id] = []
            }
        }
    } else {
        const res = await subjectStore.fetchAllByClass(clazz.clazzId, 0, 0)
        const { core, groups } = splitSubjects(res)

        coreSubjects.value = core
        optionalGroups.value = groups

        for (const group of groups) {
            if (!selectedOptional[group.id]) {
                selectedOptional[group.id] = []
            }
        }
    }
}

watch(selectedOptional, (val) => {
    form.optionalSubjects = { ...val }
}, { deep: true })

// Only a real class *change* wipes the optional picks - the first assignment (restoring the
// step's saved state on mount/resume) must keep them.
watch(() => form.classId, async (val, oldVal) => {
    if (val && !oldVal) {
        await fetchSubjects(val)
    } else if (val) {
        selectedCore.value = []
        Object.keys(selectedOptional).forEach(key => {
            selectedOptional[key] = []
        })
        await fetchSubjects(val)
    }
}, { immediate: true })

watch(() => state, (val) => {
    if (!val) return
    Object.assign(form, val)
    selectedCore.value = val.coreSubjects || []
    if (val.optionalSubjects) {
        for (const [groupId, v] of Object.entries(val.optionalSubjects)) selectedOptional[groupId] = asList(v)
        form.optionalSubjects = { ...selectedOptional }
    }
}, { immediate: true, deep: true })

watch([form, selectedOptional], () => emit('change', {
    ...form,
    selectedOptionIds: { ...selectedOptional }
}), { deep: true, immediate: true })

function submit() {
    emit('next', {
        ...form,
        selectedOptionIds: selectedOptional
    })
}

function back() {
    emit('back')
}

onMounted(() => {
    classSession.fetchAll(0, 0)
})
</script>

<template>
    <UCard :ui="{ body: 'p-0 sm:p-0' }">
        <template #header>
            <div>
                <p class="font-semibold md:text-xl">Academic Information</p>
                <p class="text-xs-base md:text-sm text-muted">Admission and enrollment details for the student.</p>
            </div>
        </template>

        <UForm :state="form" :schema="schema" @submit="submit">
            <!-- FORM FIELDS -->
            <div class="grid grid-cols-1 gap-4 p-4 md:grid-cols-2 md:gap-5 md:p-5">

                <UFormField data-guide="enrol-type" name="enrollmentType" label="Enrollment Type" required>
                    <USelectMenu v-model="form.enrollmentType" value-key="value" :items="enrollmentTypes"
                        placeholder="Select enrollment type" :leading-icon="ENROLLMENT_ICON" class="w-full" />
                    <template #help>
                        <p class="text-sm text-muted">
                            Select the type of enrollment for the student. This determines required fields and subject
                            options.
                        </p>
                    </template>
                </UFormField>

                <UFormField data-guide="enrol-date" name="admissionDate" label="Admission Date" required>
                    <DateInput v-model="form.admissionDate" placeholder="Select admission date"
                        :leading-icon="CALENDAR_ICON" />
                    <template #help>
                        The date the student is officially admitted. Cannot be a future date.
                    </template>
                </UFormField>

                <UFormField data-guide="enrol-class" name="classId" label="Grade / Class" required>
                    <USelectMenu v-model="form.classId" value-key="value" :items="classes" placeholder="Select grade / class"
                        :leading-icon="CLASS_ICON" class="w-full" />
                    <template #help>
                        <p class="text-sm text-muted">
                            Select the grade or class the student will be enrolled in. Subject options will be based on
                            this selection.
                        </p>
                    </template>
                </UFormField>

                <UFormField data-guide="enrol-id" name="admissionNumber" label="Student ID" required>
                    <UInput v-model="form.admissionNumber" placeholder="e.g. STU-2025-0042" :leading-icon="ID_ICON" />
                    <template #help>
                        <p class="text-sm text-muted">
                            Enter a unique student ID or admission number. This is used for record-keeping and should
                            follow your school's existing format if applicable.
                        </p>
                    </template>
                </UFormField>

                <UFormField data-guide="enrol-transfer" name="previousSchool" label="Previous School" :required="isTransfer">
                    <UInput v-model="form.previousSchool" placeholder="Enter name of previous school"
                        :leading-icon="SCHOOL_ICON" />
                    <template #help>
                        <span v-if="isTransfer">Required for transfer and re-enrolled students.</span>
                        <span v-else>Optional. Only required if the student is transferring or re-enrolling.</span>
                    </template>
                </UFormField>

                <UFormField name="lastGradeCompleted" label="Last Grade Completed" :required="isTransfer">
                    <UInput v-model="form.lastGradeCompleted" placeholder="e.g. Grade 5, JSS 2"
                        :leading-icon="BOOK_ICON" />
                    <template #help>
                        <span v-if="isTransfer">Required for transfer and re-enrolled students.</span>
                        <span v-else>Optional. Enter the highest grade the student successfully completed.</span>
                    </template>
                </UFormField>

            </div>

            <!-- SUBJECTS -->
            <div data-guide="enrol-subjects" v-if="form.classId" class="space-y-6 pb-6">

                <!-- CORE SUBJECTS -->
                <div class="space-y-3 px-4 md:px-5">
                    <div class="flex justify-between items-center">
                        <div class="flex gap-2 items-center">
                            <UIcon :name="LOCK_ICON" />
                            <p class="font-medium">Core Subjects</p>
                        </div>
                        <UBadge label="Required" color="primary" />
                    </div>

                    <!-- Subjects list -->
                    <div v-if="coreSubjects.length" class="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div v-for="subject in coreSubjects" :key="subject.id"
                            class="group rounded-2xl border border-default bg-default p-4 transition-all hover:border-primary hover:bg-primary/5 hover:shadow-sm">
                            <div class="flex items-start gap-3">
                                <!-- Subject Icon -->
                                <div
                                    class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <UIcon :name="BOOK_ICON" class="text-xl" />
                                </div>

                                <!-- Subject Details -->
                                <div class="min-w-0 flex-1">
                                    <div class="flex items-start justify-between gap-3">
                                        <div>
                                            <h4 class="font-semibold">
                                                {{ subject.subjectName }}
                                            </h4>

                                            <div class="mt-1 flex items-center gap-1 text-sm text-muted">
                                                <UIcon :name="TEACHER_ICON" class="text-xs" />
                                                <span>{{ subject.teacherName }}</span>
                                            </div>
                                        </div>

                                        <UBadge color="success" variant="soft" label="Required" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- Empty state -->
                    <p v-else class="text-sm text-muted">
                        No core subjects are assigned to this class yet.
                    </p>
                </div>

                <!-- OPTIONAL SUBJECT GROUPS -->
                <div v-for="group in optionalGroups" :key="group.id" class="space-y-3 px-4 md:px-5">
                    <div class="flex justify-between items-center">
                        <div class="flex gap-2 items-center">
                            <UIcon :name="OPTIONAL_SUBJECT_ICON" class="text-primary text-lg" />
                            <p class="font-medium">{{ group.name }}</p>
                        </div>
                        <UBadge variant="soft" color="neutral"
                            :label="group.select > 1 ? `Select ${group.select}` : 'Select One'" />
                    </div>

                    <UFormField :name="`optionalSubjects.${group.id}`"
                        :hint="group.select > 1 ? `${picked(group).length} of ${group.select} chosen` : undefined">
                        <!-- Several picks: tick boxes, locked once the group is full -->
                        <UCheckboxGroup v-if="group.select > 1" v-model="selectedOptional[group.id]" :items="checkItems(group)"
                            value-key="value" variant="card" indicator="end" :ui="{
                                fieldset: 'grid grid-cols-1 gap-3 md:grid-cols-2',
                                item: 'w-full'
                            }" />
                        <URadioGroup v-else :model-value="picked(group)[0] ?? ''" :items="group.subjects" value-key="value"
                            orientation="vertical" variant="card" indicator="end" :ui="{
                                wrapper: 'grid grid-cols-1 gap-3 md:grid-cols-2',
                                item: 'w-full'
                            }" @update:model-value="pickOne(group, $event)" />
                    </UFormField>
                </div>

            </div>

            <!-- FOOTER -->
            <StudentAddFooter @back="back" />
        </UForm>
    </UCard>
</template>
