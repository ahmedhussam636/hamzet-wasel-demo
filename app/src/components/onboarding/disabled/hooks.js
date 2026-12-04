import { useRef, useState } from 'react'
import { useToast } from '@/components/toast'
import { auth as authApi } from '@/lib/api/endpoints'
import { errorMessage, fieldErrors } from '@/lib/api/client'
import { normalizeEgyptPhone, pick } from '@/lib/api/normalize'
import { resolvePreset, useA11y } from '@/lib/accessibility'
import { useLookups } from '@/lib/lookups'
import { saveOnboardingSnapshot } from '@/lib/onboarding-prefs'
import { useStore } from '@/lib/store'
import { DONE_STEP, EMPTY_FORM, MANUAL_DISPLAY } from './constants'
import { resolveOnboardingAccommodationIds, savePreferences, registerDisabledUser } from './signup'
import { validateStep } from './utils'

// The wizard's state and its server calls: register (step 3) → confirm code (step 4) → done
export function useDisabledSignup() {
  const { signInApi, patchMe, refreshMe } = useStore()
  const lookups = useLookups()
  const { setNeeds, setManual } = useA11y()
  const { toast } = useToast()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [resending, setResending] = useState(false)
  const [ticket, setTicket] = useState('')
  const [sentPhone, setSentPhone] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [failedSaves, setFailedSaves] = useState(0)
  const lock = useRef(false)
  const preset = resolvePreset(form.needTypes, form.manualMode ? MANUAL_DISPLAY : {})

  const set = patch => { setForm(f => ({ ...f, ...patch })); setError('') }

  const finish = async authResponse => {
    const user = await signInApi(authResponse)
    const accList = lookups.accommodations || []
    const accommodationIds = resolveOnboardingAccommodationIds(form, accList)

    // Keep an in-session snapshot so Account Settings immediately matches onboarding choices
    saveOnboardingSnapshot(user?.user_id, {
      needTypes: form.needTypes,
      workArrangement: form.workArr[0] || null,
      employmentType: form.empTypes[0] || null,
      accommodationIds,
    })

    patchMe({
      ...(form.name.trim() ? { display_name: form.name.trim() } : {}),
      ...(form.city ? { city: form.city } : {}),
    })

    setFailedSaves(await savePreferences(form, preset, accList))
    setNeeds(form.needTypes)
    if (form.manualMode) setManual(MANUAL_DISPLAY)
    refreshMe().catch(() => {})
    // The password is not needed any more
    setForm(f => ({ ...f, password: '', confirmPassword: '' }))
    setOtpCode('')
    setStep(DONE_STEP)
  }

  const register = async () => {
    const accountProblem = validateStep(1, form)
    if (accountProblem) { setStep(1); setError(accountProblem); return }
    const res = await registerDisabledUser(form)
    if (res?.accessToken) {
      await finish(res)
      toast('تم إنشاء حسابك بنجاح')
      return
    }
    const regTicket = pick(res, 'registration_ticket', 'registrationTicket')
    if (!regTicket) { setError('لم يُرجع الخادم تذكرة التحقق. حاول مرة أخرى.'); return }
    setTicket(regTicket)
    setSentPhone(pick(res, 'phone') || normalizeEgyptPhone(form.phone))
    toast('تم إرسال رمز التحقق إلى هاتفك')
    setStep(4)
  }

  const complete = async () => {
    const authResponse = await authApi.registerComplete(ticket, otpCode)
    await finish(authResponse)
    toast('تم تفعيل وإنشاء حسابك بنجاح')
  }

  const next = async () => {
    if (lock.current) return
    const problem = validateStep(step, form, otpCode)
    if (problem) { setError(problem); return }
    setError('')
    if (step !== 3 && step !== 4) { setStep(s => s + 1); return }
    lock.current = true
    setBusy(true)
    try {
      if (step === 3) await register()
      else await complete()
    } catch (err) {
      const firstField = Object.values(fieldErrors(err))[0]
      setError(firstField || errorMessage(err) || 'رمز التحقق غير صحيح أو منتهي الصلاحية')
      if (step === 4) setOtpCode('')
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  const back = () => { setError(''); setStep(s => Math.max(1, s - 1)) }

  const resend = async () => {
    if (!ticket || resending) return
    setResending(true); setError('')
    try {
      await authApi.registerResend(ticket)
      toast('تم إعادة إرسال رمز التحقق', 'success', { id: 'otp-resend' })
    } catch (err) { setError(errorMessage(err)) } finally { setResending(false) }
  }

  return {
    step, form, set, preset, error, busy, next, back,
    otp: { phone: sentPhone, code: otpCode, onCode: c => { setOtpCode(c); setError('') }, resending, onResend: resend },
    failedSaves,
  }
}
