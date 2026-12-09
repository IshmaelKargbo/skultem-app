import { defineStore } from 'pinia'

// Only the latest summary request is kept when filters change quickly.
let reportRequest = 0

export const usePlatformFeeStore = defineStore('platform-fee', {
  state: () => ({
    report: null as PlatformFeeReport | null,
    records: [] as Ledger[],
    meta: {} as Meta,
    loadingReport: true,
    loading: true
  }),

  actions: {
    async fetchReport(filters: { search?: string, classId?: string, type?: string, termId?: string } = {}) {
      const mine = ++reportRequest
      this.loadingReport = true
      try {
        const res = (await FeeApi().getPlatformFeeReport(filters)) ?? null
        if (mine === reportRequest) this.report = res
      } finally {
        if (mine === reportRequest) this.loadingReport = false
      }
    },
    async fetchEntries(page: number = 1, size: number = 10, filters: LedgerFilters = {}) {
      this.loading = true
      try {
        const response = await FeeApi().getPlatformFeeEntries(page, size, filters)
        this.records = response?.data || []
        this.meta = response?.meta || {} as Meta
      } finally {
        this.loading = false
      }
    }
  }
})
