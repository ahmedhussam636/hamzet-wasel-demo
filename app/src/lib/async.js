import { useCallback, useEffect, useRef, useState } from 'react'
import { useToast } from '@/components/toast'
import { errorMessage } from '@/lib/api/client'

// Loads data once per dependency change; keeps the previous data while reloading so the
// screen does not flash. fn receives an AbortSignal. Pass enabled:false to skip loading.
export function useAsync(fn, deps = [], { enabled = true } = {}) {
  const [state, setState] = useState({ data: undefined, error: null, loading: enabled })
  const [tick, setTick] = useState(0)
  const fnRef = useRef(fn)
  fnRef.current = fn

  useEffect(() => {
    if (!enabled) {
      setState(s => (s.loading ? { ...s, loading: false } : s))
      return undefined
    }
    const ctrl = new AbortController()
    let alive = true
    setState(s => ({ ...s, loading: true, error: null }))
    Promise.resolve()
      .then(() => fnRef.current(ctrl.signal))
      .then(
        data => { if (alive) setState({ data, error: null, loading: false }) },
        error => { if (alive && !error?.aborted) setState(s => ({ ...s, error, loading: false })) },
      )
    return () => { alive = false; ctrl.abort() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, enabled, tick])

  const reload = useCallback(() => setTick(t => t + 1), [])
  const setData = useCallback(update => setState(s => ({ ...s, data: typeof update === 'function' ? update(s.data) : update })), [])
  return { ...state, reload, setData }
}

// Runs a mutation, tracks which keys are pending, and reports through coss toasts.
// Every key owns one toast id, so repeated clicks/failures update one toast instead of stacking.
// Options: success (string | data => string), loading (string: shows a loading toast that turns
// into the success/error toast), onError (custom handling), silent (no error toast).
// Returns { ok, data } or { ok:false, error } so callers can branch without try/catch.
export function useAction() {
  const { toast } = useToast()
  const [pending, setPending] = useState(() => new Set())

  const run = useCallback(async (key, fn, { success, loading, onError, silent = false } = {}) => {
    const id = `action:${key}`
    setPending(prev => new Set(prev).add(key))
    if (loading) toast(loading, 'loading', { id, timeout: 0 })
    try {
      const data = await fn()
      if (success) toast(typeof success === 'function' ? success(data) : success, 'success', { id, timeout: 4000 })
      else if (loading) toast.dismiss(id)
      return { ok: true, data }
    } catch (error) {
      if (error?.aborted) {
        if (loading) toast.dismiss(id)
      } else {
        const msg = errorMessage(error)
        if (onError) {
          if (loading) toast.dismiss(id)
          onError(msg, error)
        } else if (!silent) toast(msg, 'error', { id, timeout: 6000 })
        else if (loading) toast.dismiss(id)
      }
      return { ok: false, error }
    } finally {
      setPending(prev => {
        const next = new Set(prev)
        next.delete(key)
        return next
      })
    }
  }, [toast])

  const isPending = useCallback(key => pending.has(key), [pending])
  return { run, isPending, anyPending: pending.size > 0 }
}
