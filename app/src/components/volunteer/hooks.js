import { help } from '@/lib/api/endpoints'
import { useAsync } from '@/lib/async'
import { items } from '@/lib/api/normalize'
import { classifyMine, isLive } from './utils'

const MAX_DETAILS = 30

// The requests this volunteer offered on, each with its detail (own offer, pick, assignment),
// sorted into { awaiting, active, offers }
export function useMyHelp(myId) {
  return useAsync(async () => {
    const live = items(await help.mine(1, 50)).filter(isLive).slice(0, MAX_DETAILS)
    const entries = await Promise.all(live.map(async request => ({
      request,
      detail: await help.get(request.requestId).catch(() => null),
    })))
    return classifyMine(entries, myId)
  }, [myId], { enabled: !!myId })
}
