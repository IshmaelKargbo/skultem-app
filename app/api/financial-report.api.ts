export const FinancialReportApi = () => {
  const { $api } = useNuxtApp()

  return {
    // The whole Reports section for an academic year (default: the one being viewed) or one term of it.
    overview: async (academicYearId?: string, termId?: string) => {
      const query = new URLSearchParams()
      if (academicYearId) query.set('academicYearId', academicYearId)
      if (termId) query.set('termId', termId)
      const res = await $api(`/report/finance/overview?${query.toString()}`) as any
      return res?.data as FinancialOverview | undefined
    }
  }
}
