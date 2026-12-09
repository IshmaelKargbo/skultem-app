// The Reports section (financial reports): one overview per academic year or term, from
// GET /report/finance/overview - see FinancialOverviewDTO on the backend for what each figure means.
export type FinancialSummary = {
    expected: number
    collected: number
    outstanding: number
    collectionRate: number
    students: number
    studentsOwing: number
    // Each student's fees together: all paid, some paid, nothing paid yet.
    studentsFullyPaid: number
    studentsPartlyPaid: number
    studentsNotPaid: number
    feeIncome: number
    salesIncome: number
    totalIncome: number
    expenses: number
    payroll: number
    totalCosts: number
    net: number
}

export type FinancialClassRow = {
    className: string
    students: number
    studentsOwing: number
    expected: number
    collected: number
    outstanding: number
    collectionRate: number
}

export type FinancialTermRow = {
    termId: string
    termName: string | null
    expected: number
    collected: number
    outstanding: number
    collectionRate: number
}

export type FinancialMonthRow = {
    month: string
    label: string
    feeIncome: number
    salesIncome: number
    expenses: number
    payroll: number
    net: number
}

export type FinancialOverview = {
    academicYearId: string
    academicYearName: string
    termId: string | null
    termName: string | null
    from: string
    to: string
    // False for staff limited to some sections: the school-wide money (sales, expenses, payroll, profit) is left out.
    costsIncluded: boolean
    summary: FinancialSummary
    byClass: FinancialClassRow[]
    byFeeCategory: { categoryName: string, expected: number, collected: number, outstanding: number, collectionRate: number }[]
    byTerm: FinancialTermRow[]
    byMonth: FinancialMonthRow[]
    expensesByCategory: { category: string, amount: number, count: number }[]
    paymentMethods: { method: string, amount: number, count: number }[]
}

// A share as a whole-ish percentage (one decimal), 0 when there's nothing to divide by.
export function percentOf(part: number, whole: number): number {
    return whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0
}
