import { useState } from 'react'
import { useToast } from '@/components/toast'
import { useAsync } from '@/lib/async'
import { landing as landingApi, stats as statsApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { pick } from '@/lib/api/normalize'
import { STAT_FIELDS } from './constants'

// Public numbers from /stats/public and /landing/stats; fails only when both calls fail
export function useLandingStats() {
  return useAsync(async () => {
    const [pub, land] = await Promise.allSettled([statsApi.public(), landingApi.stats()])
    if (pub.status === 'rejected' && land.status === 'rejected') throw pub.reason
    const merged = {
      ...(land.status === 'fulfilled' && land.value && typeof land.value === 'object' ? land.value : {}),
      ...(pub.status === 'fulfilled' && pub.value && typeof pub.value === 'object' ? pub.value : {}),
    }
    return STAT_FIELDS
      .map(f => ({ ...f, value: Number(pick(merged, f.key)) }))
      .filter(f => Number.isFinite(f.value) && f.value > 0)
      .slice(0, 4)
  }, [])
}

// Form state + one guarded submit for the public forms. validate returns an error message or ''.
export function usePublicForm(initial, { validate, submit, success }) {
  const { toast } = useToast()
  const [values, setValues] = useState(initial)
  const [website, setWebsite] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const set = key => e => { setValues(v => ({ ...v, [key]: e.target.value })); setError('') }

  const onSubmit = async e => {
    e.preventDefault()
    if (busy) return
    const problem = validate(values)
    if (problem) return setError(problem)
    setBusy(true); setError('')
    try {
      await submit(values, website)
      setValues(initial)
      toast(success)
    } catch (err) { setError(errorMessage(err)) } finally { setBusy(false) }
  }

  return { values, set, website, setWebsite, busy, error, onSubmit }
}
