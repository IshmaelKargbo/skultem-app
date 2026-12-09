// Fees Reporting response shapes (FeeReportApi / useFeeReportStore). They mirror the backend records in
// application/dto (FeeDashboardSummaryDTO, FeeTermSummaryDTO, StudentFeeBalanceDTO, ...): amounts are
// numbers, LocalDate fields are 'YYYY-MM-DD' strings and Instant fields are ISO timestamps.

export type FeeDashboardSummary = {
    academicYearId: string | null
    academicYearName: string | null
    termId: string | null
    termName: string | null
    totalExpected: number
    totalCollected: number
    totalOutstanding: number
    collectionRate: number
    totalStudents: number
    studentsFullyPaid: number
    studentsWithBalance: number
    studentsNoPayment: number
}

export type ClassFeeSummaryRow = {
    classSessionId: string
    className: string
    sectionName: string | null
    streamName: string | null
    expected: number
    collected: number
    outstanding: number
    collectionRate: number
    totalStudents: number
    fullyPaidStudents: number
    studentsWithBalance: number
    partlyPaidStudents: number
    noPaymentStudents: number
}

export type FeeTermSummary = {
    totalExpected: number
    totalCollected: number
    totalOutstanding: number
    collectionRate: number
    totalStudents: number
    fullyPaidStudents: number
    studentsWithBalance: number
    partlyPaidStudents: number
    noPaymentStudents: number
    classes: ClassFeeSummaryRow[]
}

export type StudentFeeBalance = {
    studentId: string
    admissionNumber: string | null
    studentName: string
    className: string | null
    expected: number
    paid: number
    balance: number
    status: string
    overdue: number
}

export type ClassOutstandingRow = {
    classSessionId: string
    className: string
    outstanding: number
    studentsWithOutstanding: number
    overdue: number
    totalStudents: number
    expected: number
    collectionRate: number
}

export type FeeTypeOutstandingRow = {
    feeCategoryId: string
    feeCategoryName: string
    outstanding: number
    studentsWithOutstanding: number
    overdue: number
    expected: number
}

export type OutstandingFeesReport = {
    totalOutstanding: number
    studentsWithOutstanding: number
    totalOverdue: number
    studentsOverdue: number
    totalExpected: number
    byClass: ClassOutstandingRow[]
    byFeeType: FeeTypeOutstandingRow[]
    topStudents: StudentFeeBalance[]
}

export type PaymentMethodAmount = {
    method: string
    amount: number
    transactionCount: number
    percentage: number
}

// One bucket of a Daily Collection breakdown (a day, a fee type or a recorder).
export type CollectionGroup = {
    key: string
    label: string
    amount: number
    count: number
    percentage: number
}

export type DailyCollectionReport = {
    from: string
    to: string
    totalCollected: number
    paymentCount: number
    studentCount: number
    byMethod: PaymentMethodAmount[]
    byDay: CollectionGroup[]
    byFeeType: CollectionGroup[]
    byRecorder: CollectionGroup[]
}

export type FeePaymentRow = {
    id: string
    paidAt: string
    receiptNo: string | null
    studentId: string
    studentName: string
    className: string | null
    feeCategoryName: string | null
    amount: number
    method: string
    recordedBy: string | null
}

export type PaymentMethodMonthRow = {
    month: string
    label: string
    cash: number
    bank: number
    mobileMoney: number
    total: number
}

// byDates: payments received from `from` to `to`; otherwise payments toward the year's (or term's) fees.
export type PaymentMethodSummary = {
    totalCollected: number
    methods: PaymentMethodAmount[]
    paymentCount: number
    studentCount: number
    byDates: boolean
    from: string | null
    to: string | null
    academicYearName: string | null
    termName: string | null
    byMonth: PaymentMethodMonthRow[]
}

// Query filters for /fee/report/student-balances (and its export). sortBy: NAME | BALANCE | CLASS.
export type StudentBalanceFilters = {
    academicYearId?: string
    termId?: string
    classSessionId?: string
    status?: string
    feeCategoryId?: string
    balanceMin?: string
    balanceMax?: string
    sortBy?: string
    direction?: string
}

// Query filters for /fee/report/payment-history (and its export). from/to: 'YYYY-MM-DD', the school's days.
export type PaymentHistoryFilters = {
    from?: string
    to?: string
    academicYearId?: string
    termId?: string
    classSessionId?: string
    studentId?: string
    method?: string
    recordedByUserId?: string
}
