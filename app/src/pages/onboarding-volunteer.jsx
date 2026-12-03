import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useStore } from '@/lib/store'
import { fieldErrors, isApiError } from '@/lib/api/client'
import { normalizeEgyptPhone } from '@/lib/api/normalize'
import { Alert } from '@/components/kit'
import { WizardFrame } from '@/components/onboarding-widgets'
import { Button } from '@/components/ui/button'
import { ConfirmCodeStep } from '@/components/onboarding/volunteer/confirm-code-step'
import { DoneScreen } from '@/components/onboarding/volunteer/done-screen'
import { useOnboardingOtp, useVolunteerRegistration } from '@/components/onboarding/volunteer/hooks'
import { StepAccount } from '@/components/onboarding/volunteer/step-account'
import { StepHelpMode } from '@/components/onboarding/volunteer/step-help-mode'
import { StepIdDocs } from '@/components/onboarding/volunteer/step-id-docs'
import { StepInterview } from '@/components/onboarding/volunteer/step-interview'
import { StepLocation } from '@/components/onboarding/volunteer/step-location'
import { StepOtp } from '@/components/onboarding/volunteer/step-otp'
import { StepSelfie } from '@/components/onboarding/volunteer/step-selfie'
import { StepSocials } from '@/components/onboarding/volunteer/step-socials'
import { StepVerifyIntro } from '@/components/onboarding/volunteer/step-verify-intro'
import { INITIAL_FORM, LAST_STEP, STEPS, stepForFields, validateStep } from '@/components/onboarding/volunteer/utils'

export default function VolunteerOnboarding({ onBackToRole }) {
  const navigate = useNavigate()
  const { signInApi } = useStore()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(INITIAL_FORM)
  const [error, setError] = useState('')
  const [serverErrors, setServerErrors] = useState({})
  const [ticketCode, setTicketCode] = useState('')

  const otp = useOnboardingOtp(msg => setError(msg))
  const reg = useVolunteerRegistration({
    signInApi,
    onError: (msg, err) => {
      const fields = fieldErrors(err)
      setServerErrors(fields)
      const target = stepForFields(fields)
      if (target && !reg.ticket) setStep(target)
      setError(err instanceof Error && !isApiError(err) && err.message ? err.message : msg)
    },
  })
  const busy = reg.busy || otp.verifying
  const targets = { phone: normalizeEgyptPhone(form.phone), email: form.email.trim() }

  const set = patch => {
    setForm(f => ({ ...f, ...patch }))
    setError('')
    setServerErrors(e => {
      const n = { ...e }
      Object.keys(patch).forEach(k => delete n[k.toLowerCase()])
      return n
    })
  }

  const verifyOtpStep = async () => {
    const target = targets[otp.channel]
    if (otp.verified?.target === target) return true
    if (otp.sentTo !== target) return setError('اضغط «إرسال رمز التحقق» أولاً') || false
    if (otp.code.length !== 6) return setError('أدخل رمز التحقق المكون من 6 أرقام') || false
    return otp.verify(target)
  }

  const next = async () => {
    if (busy) return
    if (step === LAST_STEP && reg.ticket) {
      if (ticketCode.length !== 6) return setError('أدخل رمز التحقق المكون من 6 أرقام')
      setError('')
      await reg.complete(form, ticketCode)
      return
    }
    const problem = validateStep(step, form)
    if (problem) return setError(problem)
    setError('')
    if (step === 5 && !(await verifyOtpStep())) return
    if (step === LAST_STEP) {
      // The token proves the phone; an e-mail token falls back to the registration ticket flow
      const otpToken = otp.verified?.target === targets.phone ? otp.verified.token : undefined
      await reg.submit({ ...form, otpToken })
      return
    }
    setStep(s => s + 1)
  }

  const back = () => {
    setError('')
    if (step === 1) onBackToRole()
    else setStep(s => s - 1)
  }

  if (reg.done) {
    return (
      <WizardFrame steps={STEPS} current={STEPS.length + 1} title='حساب متطوع'>
        <DoneScreen form={form} result={reg.done} onGo={path => navigate(path)} />
      </WizardFrame>
    )
  }

  const confirming = step === LAST_STEP && !!reg.ticket

  return (
    <WizardFrame steps={STEPS} current={step} title='حساب متطوع'>
      <div className='enter min-h-[290px]' key={confirming ? 'confirm' : step} aria-busy={busy}>
        {step === 1 && <StepAccount form={form} set={set} errors={serverErrors} />}
        {step === 2 && <StepHelpMode value={form.helpMode} onChange={helpMode => set({ helpMode })} />}
        {step === 3 && <StepLocation form={form} set={set} onSkip={() => { set({ governorate: '', city: '' }); setStep(4) }} />}
        {step === 4 && <StepVerifyIntro onStart={next} />}
        {step === 5 && <StepOtp otp={otp} targets={targets} onEdit={() => setError('')} />}
        {step === 6 && <StepIdDocs form={form} set={set} onError={setError} />}
        {step === 7 && <StepSocials form={form} set={set} errors={serverErrors} />}
        {step === 8 && <StepSelfie value={form.selfie} onChange={selfie => set({ selfie })} />}
        {step === 9 && !confirming && <StepInterview form={form} set={set} />}
        {confirming && (
          <ConfirmCodeStep
            phone={reg.ticket.phone}
            code={ticketCode}
            onCodeChange={v => { setTicketCode(v); setError('') }}
            resendSec={reg.resendSec}
            resending={reg.resending}
            onResend={reg.resend}
          />
        )}
      </div>

      {error && <Alert tone='error' className='mt-4'>{error}</Alert>}

      {/* Step 4 has its own central call to action */}
      <div className='mt-8 flex items-center justify-between border-t border-[#172B2C]/12 pt-5'>
        {!confirming
          ? <Button type='button' variant='outline' disabled={busy} onClick={back}><ChevronRight className='size-4' aria-hidden='true' />السابق</Button>
          : <span />}
        {step !== 4 && (
          <Button type='button' loading={busy} onClick={next}>
            {confirming ? 'تأكيد الرمز وإنشاء الحساب' : step === LAST_STEP ? 'تأكيد الموعد وإنشاء الحساب' : 'متابعة'}
            <ChevronLeft className='size-4' aria-hidden='true' />
          </Button>
        )}
      </div>
    </WizardFrame>
  )
}
