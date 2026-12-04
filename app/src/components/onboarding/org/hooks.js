import { useCallback, useRef, useState } from 'react'
import { useToast } from '@/components/toast'
import { errorMessage } from '@/lib/api/client'
import { auth as authApi, organization } from '@/lib/api/endpoints'
import { items, label, pick } from '@/lib/api/normalize'
import { useAsync } from '@/lib/async'
import { useStore } from '@/lib/store'
import { mapServerErrors } from './utils'

// A public catalogue from /meta (business fields, employee ranges...) as [{ key, name }]
export function useCatalog(fetcher) {
  const state = useAsync(() => fetcher(), [])
  const list = items(state.data)
    .map(x => (typeof x === 'string' ? { key: x, name: x } : { key: String(pick(x, 'key', 'id') ?? ''), name: label(x) }))
    .filter(x => x.key)
  return { ...state, list }
}

// Sign-up with a pending registration ticket: register → phone OTP → tokens → signed in.
// Passwords only live in the caller's state and are never stored here.
export function useOrgSignup({ register, serverKeys }) {
  const { signInApi } = useStore()
  const { toast } = useToast()
  const [ticket, setTicket] = useState('')
  const [sentPhone, setSentPhone] = useState('')
  const [busy, setBusy] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const lock = useRef(false)

  const guard = async fn => {
    if (lock.current) return null
    lock.current = true
    setBusy(true)
    setError('')
    try { return await fn() } finally { lock.current = false; setBusy(false) }
  }

  // Resolves { outcome: 'otp' | 'signed-in' | null, fieldErrs }; null while another request is running
  const submit = (body, fallbackPhone) => guard(async () => {
    try {
      const res = await register(body)
      if (res?.accessToken) {
        await signInApi(res, { remember: true })
        return { outcome: 'signed-in', fieldErrs: {} }
      }
      const regTicket = pick(res, 'registration_ticket', 'registrationTicket')
      if (!regTicket) {
        setError('لم يُرجع الخادم تذكرة التحقق. حاول مرة أخرى')
        return { outcome: null, fieldErrs: {} }
      }
      setTicket(regTicket)
      setSentPhone(pick(res, 'phone') || fallbackPhone)
      toast('تم إرسال رمز التحقق إلى هاتفك')
      return { outcome: 'otp', fieldErrs: {} }
    } catch (err) {
      setError(errorMessage(err))
      return { outcome: null, fieldErrs: mapServerErrors(err, serverKeys) }
    }
  })

  const verify = code => guard(async () => {
    try {
      const authResponse = await authApi.registerComplete(ticket, code)
      await signInApi(authResponse, { remember: true })
      setTicket('')
      // Truthy on success: the account role when the server sent it
      return authResponse?.role || true
    } catch (err) {
      setError(errorMessage(err) || 'رمز التحقق غير صحيح أو منتهي الصلاحية')
      return false
    }
  })

  const resend = async () => {
    if (!ticket || resending) return
    setResending(true)
    setError('')
    try {
      await authApi.registerResend(ticket)
      toast('تم إعادة إرسال رمز التحقق', 'success', { id: 'otp-resend' })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setResending(false)
    }
  }

  return { submit, verify, resend, busy, resending, error, setError, sentPhone }
}

// After the account exists: upload logo/cover/documents, then submit the organization for review.
// tasks: [{ key, label, run }]. Finished tasks are skipped when the person retries.
export function useOrgFinalize() {
  const [state, setState] = useState({ status: 'idle', failures: [], submitted: false })
  const doneKeys = useRef(new Set())
  const tasksRef = useRef([])
  const running = useRef(false)

  const run = useCallback(async tasks => {
    if (tasks) tasksRef.current = tasks
    if (running.current) return
    running.current = true
    setState(s => ({ ...s, status: 'working', failures: [] }))
    const failures = []
    for (const t of tasksRef.current) {
      if (doneKeys.current.has(t.key)) continue
      try {
        await t.run()
        doneKeys.current.add(t.key)
      } catch (err) {
        failures.push({ key: t.key, label: t.label, message: errorMessage(err) })
      }
    }
    let submitted = doneKeys.current.has('submit')
    if (!failures.length && !submitted) {
      try {
        await organization.submit()
        doneKeys.current.add('submit')
        submitted = true
      } catch (err) {
        failures.push({ key: 'submit', label: 'إرسال الملف لمراجعة الإدارة', message: errorMessage(err) })
      }
    }
    running.current = false
    setState({ status: failures.length ? 'partial' : 'done', failures, submitted })
  }, [])

  return { ...state, run, retry: () => run() }
}
