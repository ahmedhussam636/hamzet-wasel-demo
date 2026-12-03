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

// Runs a mutation, tracks which keys are pending, and toasts the Arabic error message on failure.
// Returns { ok, data } or { ok:false, error } so callers can branch without try/catch.
export function useAction() {
  const { toast } = useToast()
  const [pending, setPending] = useState(() => new Set())

  const run = useCallback(async (key, fn, { success, onError, silent = false } = {}) => {
    setPending(prev => new Set(prev).add(key))
    try {
      const data = await fn()
      if (success) toast(typeof success === 'function' ? success(data) : success)
      return { ok: true, data }
    } catch (error) {
      if (!error?.aborted) {
        const msg = errorMessage(error)
        if (onError) onError(msg, error)
        else if (!silent) toast(msg, 'error')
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
