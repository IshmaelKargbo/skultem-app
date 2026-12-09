// The Reports section's data, shared by its tabs: loaded once per academic year + term and reused as you move
// between Revenue, Outstanding, Expenses and Profit & Loss. The term is kept in the address (?term=).
// The request on its way, shared by every caller (one per app).
const inFlight: { key: string, promise: Promise<void> | null } = { key: '', promise: null }

export function useFinancialOverview() {
  const route = useRoute()
  const router = useRouter()
  const yearStore = useAcademicYearStore()
  const termStore = useTermStore()

  const data = useState<FinancialOverview | null>('financial-overview', () => null)
  const loading = useState<boolean>('financial-overview-loading', () => false)
  const failed = useState<string>('financial-overview-error', () => '')
  const loadedFor = useState<string>('financial-overview-key', () => '')
  const counter = useState<number>('financial-overview-request', () => 0)

  const termId = computed<string>({
    get: () => String(route.query.term ?? ''),
    set: (value) => router.replace({ query: { ...route.query, term: value || undefined } })
  })
  const yearId = computed(() => yearStore.viewingYearId || yearStore.activeYear?.id || '')
  const terms = computed(() => [
    { label: 'Whole year', value: '' },
    ...termStore.records.map(t => ({ label: t.name, value: t.id }))
  ])

  async function load(force = false) {
    if (!yearStore.records.length) await yearStore.fetchAll(1, 100)
    if (!termStore.records.length) await termStore.fetchAll(1, 100)
    const key = `${yearId.value}|${termId.value}`
    if (!force && key === loadedFor.value && data.value) return
    // Several widgets on one page ask at once: they share the request already on its way.
    if (!force && inFlight.key === key && inFlight.promise) return inFlight.promise
    inFlight.key = key
    inFlight.promise = fetchFor(key).finally(() => { if (inFlight.key === key) inFlight.promise = null })
    return inFlight.promise
  }

  async function fetchFor(key: string) {
    const mine = ++counter.value
    loading.value = true
    failed.value = ''
    try {
      const res = await FinancialReportApi().overview(yearId.value || undefined, termId.value || undefined)
      if (mine !== counter.value) return
      data.value = res ?? null
      loadedFor.value = key
    } catch (err: any) {
      if (mine !== counter.value) return
      failed.value = err?.data?.message || err?.message || 'Could not load the report'
    } finally {
      if (mine === counter.value) loading.value = false
    }
  }

  watch([yearId, termId], () => load())

  return { data, loading, failed, termId, terms, load }
}
