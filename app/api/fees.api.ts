export const FeeApi = () => {
  const { $api } = useNuxtApp()

  return {
    getAllCategories: async (page: number, size: number) => {
      try {
        const res = await $api(`/fee/category?page=${page}&size=${size}`) as any

        if (!res)
          throw new Error('Failed to fetch fee categories')

        const data = res.data
        const meta = useMeta(res.meta)

        return { ...res, data, meta }

      } catch (err: any) {
        useHandleError(err)
      }
    },
    getClassFeeDetails: async (session: string, term: string, page: number, size: number) => {
      try {
        const res = await $api(`/fee/details?session=${session}&term=${term}&page=${page}&size=${size}`) as any

        if (!res)
          throw new Error('Failed to fetch class fee details')

        return res.data

      } catch (err: any) {
        useHandleError(err)
      }
    },
    getLedger: async (page: number, size: number, filters: LedgerFilters = {}) => {
      try {
        const query = new URLSearchParams({ page: String(page), size: String(size) })
        for (const [key, value] of Object.entries(filters)) {
          if (value) query.set(key, value)
        }

        const res = await $api(`/fee/ledger?${query.toString()}`) as any

        if (!res)
          throw new Error('Failed to fetch fee ledgers')

        const data = res.data as any
        const meta = useMeta(res.meta)
        const total: LedgerReport = {
          finalBalance: data.finalBalance,
          totalCredit: data.totalCredit,
          totalDebit: data.totalDebit
        }

        return { total, data: data.records, meta }

      } catch (err: any) {
        useHandleError(err)
      }
    },
    caculateDiscountReport: async () => {
      try {
        const res = await $api('/fee/discount/report') as any

        if (!res)
          throw new Error('Failed to fetch fee discount report')

        return res.data;
      } catch (err: any) {
        useHandleError(err)
      }
    },
    // The platform fee (Skultem's, collected by the school on its behalf) - separate from the school's
    // own student ledger.
    // filters: the entries list's own (search, class, type, term), so the totals match its rows.
    getPlatformFeeReport: async (filters: { search?: string, classId?: string, type?: string, termId?: string } = {}) => {
      try {
        const query = new URLSearchParams()
        for (const [k, v] of Object.entries(filters)) if (v) query.set(k, v)
        const res = await $api(`/fee/platform/report${query.toString() ? `?${query}` : ''}`) as any

        if (!res)
          throw new Error('Failed to fetch platform fee report')

        return res.data as PlatformFeeReport
      } catch (err: any) {
        useHandleError(err)
      }
    },
    getPlatformFeeEntries: async (page: number, size: number, filters: LedgerFilters = {}) => {
      try {
        const query = new URLSearchParams({ page: String(page), size: String(size) })
        for (const [key, value] of Object.entries(filters)) {
          if (value) query.set(key, value)
        }

        const res = await $api(`/fee/platform/entries?${query.toString()}`) as any

        if (!res)
          throw new Error('Failed to fetch platform fee entries')

        return { data: res.data as Ledger[], meta: useMeta(res.meta) }
      } catch (err: any) {
        useHandleError(err)
      }
    },
    // The ledger's totals for the same filters as the list (search, class, type, term).
    caculateLedgerReport: async (filters: { search?: string, classId?: string, type?: string, termId?: string } = {}) => {
      try {
        const query = new URLSearchParams()
        for (const [k, v] of Object.entries(filters)) if (v) query.set(k, v)
        const res = await $api(`/fee/ledger/report${query.toString() ? `?${query}` : ''}`) as any

        if (!res)
          throw new Error('Failed to fetch fee ledger report')

        return res.data;
      } catch (err: any) {
        useHandleError(err)
      }
    },
    createDiscount: async (payload: CreateFeeDiscountDto) => {
      try {
        return await $api('/fee/discount', {
          method: 'POST',
          body: payload
        })
      } catch (err: any) {
        useHandleError(err)
      }
    },
    deleteDiscount: async (id: string) => {
      try {
        return await $api(`/fee/discount/${id}`, { method: 'DELETE' })
      } catch (err: any) {
        useHandleError(err)
      }
    },
    getAllPayments: async (page: number, size: number) => {
      try {
        const res = await $api(`/payment?page=${page}&size=${size}`) as any

        if (!res)
          throw new Error('Failed to fetch fee payment')

        const data = res.data
        const meta = useMeta(res.meta)

        return { data, meta }

      } catch (err: any) {
        useHandleError(err)
      }
    },
    getAllStructures: async (page: number, size: number, termId?: string, classId?: string, studentType?: string, sortBy?: string, direction?: string, gender?: string) => {
      try {
        let query = termId ? `&termId=${termId}` : ''
        if (classId) query += `&classId=${classId}`
        if (studentType) query += `&studentType=${studentType}`
        if (gender) query += `&gender=${gender}`
        if (sortBy) query += `&sortBy=${sortBy}`
        if (direction) query += `&direction=${direction}`
        const res = await $api(`/fee/structure?page=${page}&size=${size}${query}`) as any

        if (!res)
          throw new Error('Failed to fetch fee structures')

        const data = res.data
        const meta = useMeta(res.meta)

        return { ...res, data, meta }

      } catch (err: any) {
        useHandleError(err)
      }
    },
    getAllDiscounts: async (page: number, size: number) => {
      try {
        const res = await $api(`/fee/discount?page=${page}&size=${size}`) as any

        if (!res)
          throw new Error('Failed to fetch fee discounts')

        const data = res.data
        const meta = useMeta(res.meta)

        return { ...res, data, meta }

      } catch (err: any) {
        useHandleError(err)
      }
    },
    createCategory: async (payload: CreateFeeCategoryDto) => {
      try {
        return await $api('/fee/category', {
          method: 'POST',
          body: payload
        })
      } catch (err: any) {
        useHandleError(err)
      }
    },
    updateCategory: async (id: string, payload: CreateFeeCategoryDto) => {
      try {
        const res = await $api(`/fee/category/${id}`, {
          method: 'PUT',
          body: payload
        }) as any
        return res.data
      } catch (err: any) {
        useHandleError(err)
      }
    },
    // Students charged a "new students only" fee while marked old, or the other way round.
    wrongGroupCharges: async () => {
      try {
        const res = await $api('/fee/wrong-group-charges') as any
        return res.data as WrongGroupResult
      } catch (err: any) {
        useHandleError(err)
      }
    },
    fixWrongGroupCharges: async () => {
      try {
        const res = await $api('/fee/wrong-group-charges/fix', { method: 'POST' }) as any
        return { message: res.message as string, result: res.data as WrongGroupResult }
      } catch (err: any) {
        useHandleError(err)
      }
    },
    deleteCategory: async (id: string) => {
      try {
        return await $api(`/fee/category/${id}`, {
          method: 'DELETE'
        })
      } catch (err: any) {
        useHandleError(err)
      }
    },
    recordPayment: async (payload: RecordPaymentDto) => {
      try {
        return await withIdempotency('payment.record', payload, headers => $api('/payment', {
          method: 'POST',
          headers,
          body: payload
        }))
      } catch (err: any) {
        useHandleError(err)
      }
    },
    getReceipt: async (referenceNo: string) => {
      try {
        const res = await $api(`/payment/receipt/${referenceNo}`) as any

        if (!res)
          throw new Error('Failed to fetch receipt')

        return res.data as FeePayment[]
      } catch (err: any) {
        useHandleError(err)
      }
    },
    createStructure: async (payload: CreateFeeStructureDto) => {
      try {
        return await withIdempotency('fee.structure.create', payload, headers => $api('/fee/structure', {
          method: 'POST',
          headers,
          body: payload
        }))
      } catch (err: any) {
        useHandleError(err)
      }
    },
    getStructure: async (id: string) => {
      try {
        const res = await $api(`/fee/structure/${id}`) as any

        if (!res)
          throw new Error('Failed to fetch fee structure')

        return res.data
      } catch (err: any) {
        useHandleError(err)
      }
    },
    updateStructure: async (id: string, payload: UpdateFeeStructureDto) => {
      try {
        const res = await $api(`/fee/structure/${id}`, {
          method: 'PUT',
          body: payload
        }) as any
        return res.data
      } catch (err: any) {
        useHandleError(err)
      }
    },
    deleteStructure: async (id: string) => {
      try {
        return await $api(`/fee/structure/${id}`, {
          method: 'DELETE'
        })
      } catch (err: any) {
        useHandleError(err)
      }
    },
    assignFeeToStudent: async (payload: AssignFeeToStudentDto) => {
      try {
        return await withIdempotency('fee.structure.assign', payload, headers => $api('/fee/structure/assign', {
          method: 'POST',
          headers,
          body: payload
        }))
      } catch (err: any) {
        useHandleError(err)
      }
    },
    countByStudentsByFee: async (id: string) => {
      try {
        const res = await $api(`/fee/structure/count/${id}`) as any

        if (!res)
          throw new Error('Failed to fetch count students for fee structure')

        return res.data
      } catch (err: any) {
        useHandleError(err)
      }
    },
    countByStudentFees: async (id: string) => {
      try {
        const res = await $api(`/fee/student/${id}`) as any

        if (!res)
          throw new Error('Failed to fetch count student fees')

        return res.data
      } catch (err: any) {
        useHandleError(err)
      }
    }
  }
}

export interface WrongGroupCharge {
  studentId: string
  studentName: string
  admissionNumber: string
  enrollmentType: string
  className: string
  feeId: string
  feeName: string
  termName: string
  feeFor: string
  amount: number
  paid: number
  discounted: boolean
  canRemove: boolean
  reason: string | null
}

export interface WrongGroupResult {
  removed: number
  needsAttention: number
  items: WrongGroupCharge[]
}
