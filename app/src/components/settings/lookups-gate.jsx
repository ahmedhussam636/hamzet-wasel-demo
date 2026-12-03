import { ErrorBlock, LoadingBlock } from '@/components/async-state'
import { useLookups } from '@/lib/lookups'

// Renders its children only once the server catalogue (skills, needs, cities...) has loaded
export function LookupsGate({ rows = 2, children }) {
  const lookups = useLookups()
  if (lookups.ready) return children(lookups)
  if (lookups.error) return <ErrorBlock error={lookups.error} onRetry={lookups.reload} title='تعذر تحميل القوائم' />
  return <LoadingBlock label='جاري تحميل القوائم' rows={rows} />
}
