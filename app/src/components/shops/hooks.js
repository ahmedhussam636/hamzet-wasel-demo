import { useEffect, useState } from 'react'
import { useLookups } from '@/lib/lookups'
import { meta } from '@/lib/api/endpoints'
import { useAsync } from '@/lib/async'
import { items, label } from '@/lib/api/normalize'

// Value that follows `value` after `delay` ms without changes (search boxes)
export function useDebouncedValue(value, delay = 350) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

// Governorate names from the server catalogue (GET /meta/lookups), falling back to
// GET /meta/governorates when the lookups payload has none. Shops store the Arabic name.
export function useGovernorateNames() {
  const lookups = useLookups()
  const fromLookups = (lookups?.governorates || []).map(g => g.name).filter(Boolean)
  const needFallback = !!lookups?.ready && fromLookups.length === 0
  const fallback = useAsync(
    async () => items(await meta.governorates()).map(label).filter(Boolean),
    [],
    { enabled: needFallback },
  )
  return fromLookups.length ? fromLookups : (fallback.data || [])
}
