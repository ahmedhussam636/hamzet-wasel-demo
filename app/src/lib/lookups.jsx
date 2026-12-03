import { createContext, useContext, useMemo } from 'react'
import { EMPLOYMENT_TYPES, FACILITY_LABELS, WORK_ARRANGEMENTS } from './constants.js'
import { meta } from './api/endpoints'
import { DAY_LABELS, label, pick } from './api/normalize'
import { useAsync } from './async'

// Catalogue values (needs, accommodations, skills, cities...) from GET /meta/lookups.
// IDs come from the server, so screens must always go through these lists.

const Ctx = createContext(null)
const CACHE_KEY = 'hw-lookups-v2'

function normalize(d) {
  const lookup = list => (Array.isArray(list) ? list : []).map(x => (typeof x === 'string'
    ? { key: x, name: x }
    : { id: pick(x, 'id'), key: String(pick(x, 'key', 'id') ?? ''), name: label(x), category: x.category, description: x.descriptionAr }))
  return buildHelpers({
    need_types: lookup(d?.need_types).map(n => ({ ...n, name: n.name || n.key })),
    accommodations: lookup(d?.accommodations),
    skills: lookup(d?.skills),
    cities: lookup(d?.cities),
    governorates: lookup(d?.governorates),
    interest_fields: lookup(d?.interest_fields),
    suggested_skills: lookup(d?.suggested_skills),
    employment_types: (d?.employment_types || Object.keys(EMPLOYMENT_TYPES)).map(k => ({ key: k, name: EMPLOYMENT_TYPES[k] || k })),
    work_arrangements: (d?.work_arrangements || Object.keys(WORK_ARRANGEMENTS)).map(k => ({ key: k, name: WORK_ARRANGEMENTS[k] || k })),
    days: (d?.days || Object.keys(DAY_LABELS)).map(k => ({ key: k, name: DAY_LABELS[k] || k })),
    facility_types: (d?.facility_types || Object.keys(FACILITY_LABELS)).map(k => ({ key: k, name: FACILITY_LABELS[k] || k })),
  })
}

function buildHelpers(l) {
  const by = (list, value) => list.find(x => x.id === value || x.key === String(value) || x.name === value)
  return {
    ...l,
    accName: v => by(l.accommodations, v)?.name ?? String(v ?? ''),
    skillName: v => by(l.skills, v)?.name ?? String(v ?? ''),
    needName: v => by(l.need_types, v)?.name ?? String(v ?? ''),
    cityName: v => by(l.cities, v)?.name ?? String(v ?? ''),
    govName: v => by(l.governorates, v)?.name ?? String(v ?? ''),
    dayName: v => by(l.days, v)?.name ?? DAY_LABELS[v] ?? String(v ?? ''),
    facilityName: v => by(l.facility_types, v)?.name ?? FACILITY_LABELS[v] ?? String(v ?? ''),
    employmentName: v => EMPLOYMENT_TYPES[v] ?? String(v ?? ''),
    arrangementName: v => WORK_ARRANGEMENTS[v] ?? String(v ?? ''),
    // Resolve names or keys to catalogue ids (for endpoints that take skillIds / accommodationIds)
    skillIds: values => (values || []).map(v => by(l.skills, v)?.id).filter(v => v !== undefined && v !== null),
    accommodationIds: values => (values || []).map(v => by(l.accommodations, v)?.id).filter(v => v !== undefined && v !== null),
    interestIds: values => (values || []).map(v => by(l.interest_fields, v)?.id).filter(v => v !== undefined && v !== null),
  }
}

// Empty catalogue used until the server list arrives: label helpers fall back to the raw value
const EMPTY = normalize({})

function readCache() {
  try { return JSON.parse(sessionStorage.getItem(CACHE_KEY)) } catch { return null }
}

export function LookupsProvider({ children }) {
  const state = useAsync(async signal => {
    const cached = readCache()
    if (cached && typeof cached === 'object') return cached
    const data = await meta.lookups({ signal })
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(data)) } catch { /* storage full or blocked */ }
    return data
  }, [])
  const lists = useMemo(() => (state.data ? normalize(state.data) : null), [state.data])
  const value = useMemo(() => ({
    ...(lists || EMPTY),
    ready: !!lists,
    loading: state.loading,
    error: state.error,
    reload: state.reload,
  }), [lists, state.loading, state.error, state.reload])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// Server catalogue. While it loads `ready` is false and the lists are empty.
export function useLookups() {
  return useContext(Ctx)
}

// Kept for the sign-up flows that already import it
export const useApiLookups = useLookups
