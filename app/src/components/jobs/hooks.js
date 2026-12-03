import { useCallback, useRef, useState } from 'react'
import { useToast } from '@/components/toast'
import { errorMessage } from '@/lib/api/client'
import { items } from '@/lib/api/normalize'
import { useAsync } from '@/lib/async'
import { useStore } from '@/lib/store'
import { normalizeComment } from './utils'

// Optimistic on/off toggle with a counter (like, repost). on()/off() are idempotent server calls;
// a click while a call is in flight is ignored, and a failed call restores the previous state.
export function useOptimisticToggle(initialActive, initialCount, { on, off, failMessage, onChange }) {
  const { toast } = useToast()
  const [state, setState] = useState({ active: !!initialActive, count: initialCount || 0 })
  const [pending, setPending] = useState(false)
  const busy = useRef(false)

  const toggle = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    setPending(true)
    const prev = state
    const next = { active: !prev.active, count: Math.max(0, prev.count + (prev.active ? -1 : 1)) }
    setState(next)
    try {
      await (next.active ? on() : off())
      onChange?.(next.active)
    } catch (err) {
      setState(prev)
      toast(errorMessage(err) || failMessage, 'error')
    } finally {
      busy.current = false
      setPending(false)
    }
  }, [state, on, off, failMessage, onChange, toast])

  return { ...state, pending, toggle }
}

// Comments of one job or post, loaded only while the thread is open.
// add() shows the comment at once and removes it again if the server refuses it.
export function useComments({ open, load, add, initialCount = 0 }) {
  const { toast } = useToast()
  const { me } = useStore()
  const meId = me?.user_id
  const state = useAsync(async () => items(await load()).map(normalizeComment), [open], { enabled: open })
  const [pending, setPending] = useState([])
  const [busy, setBusy] = useState(false)
  const [added, setAdded] = useState(0)

  const submit = useCallback(async body => {
    const text = body.trim()
    if (!text || busy) return false
    setBusy(true)
    const temp = { id: `tmp-${Date.now()}`, authorId: meId, authorName: 'أنت', body: text, pending: true }
    setPending(p => [...p, temp])
    try {
      const created = await add(text)
      const real = created && typeof created === 'object' ? normalizeComment(created) : null
      state.setData(list => [...(list || []), real && real.body ? real : { ...temp, pending: false }])
      setAdded(n => n + 1)
      toast('تم إضافة التعليق')
      return true
    } catch (err) {
      toast(errorMessage(err) || 'تعذر إضافة التعليق', 'error')
      return false
    } finally {
      setPending(p => p.filter(c => c.id !== temp.id))
      setBusy(false)
    }
  }, [add, busy, meId, state, toast])

  const loaded = state.data || []
  const count = Math.max(initialCount + added, loaded.length)
  return { state, pending, busy, submit, count }
}
