import { useEffect, useState } from 'react'
import { profile as profileApi } from '@/lib/api/endpoints'
import { items, pick } from '@/lib/api/normalize'
import { useAsync } from '@/lib/async'

// Unread count for the bell; refreshed on every page change and once a minute
export function useUnreadCount(pathname) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setTick(x => x + 1), 60000)
    return () => clearInterval(t)
  }, [])
  const state = useAsync(signal => profileApi.notifications(1, 50, { signal }), [pathname, tick])
  return items(state.data).filter(n => !pick(n, 'isRead', 'is_read')).length
}
