import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { OnboardingFrame } from '@/components/onboarding-widgets'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { useOrgSignup } from '@/components/onboarding/org/hooks'
import { hasErrors, toLatinDigits } from '@/components/onboarding/org/utils'
import { OtpForm } from '@/components/onboarding/shop/OtpForm'
import { RegisterForm } from '@/components/onboarding/shop/RegisterForm'
import { RegisterRail } from '@/components/onboarding/shop/RegisterRail'
import { EMPTY_FORM, ORG_ROLES, ROLE_META, SERVER_KEYS, registerBody, validateForm } from '@/components/onboarding/shop/constants'
import { auth as authApi } from '@/lib/api/endpoints'
import { normalizeEgyptPhone } from '@/lib/api/normalize'
import { HOME } from '@/lib/routes'

// Generic sign-up (used for shops): POST /auth/register → phone OTP → POST /auth/register/complete
export default function ApiRegisterFlow({ role, onBackToRole }) {
  const navigate = useNavigate()
  const { toast } = useToast()
  const meta = ROLE_META[role] || ROLE_META.disabled_user
  const isOrg = ORG_ROLES.has(role)

  const [step, setStep] = useState(1) // 1 = form, 2 = phone OTP
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [code, setCode] = useState('')
  const signup = useOrgSignup({ register: authApi.register, serverKeys: SERVER_KEYS })

  const goHome = r => navigate(HOME[r] || HOME[role] || '/settings')

  const onChange = (key, value) => {
    setForm(f => ({ ...f, [key]: value }))
    setErrors(e => (e[key] ? { ...e, [key]: '' } : e))
    signup.setError('')
  }

  const submitForm = async e => {
    e.preventDefault()
    if (signup.busy) return
    const errs = validateForm(form, meta, isOrg)
    setErrors(errs)
    if (hasErrors(errs)) return
    const res = await signup.submit(registerBody(form, role, isOrg), normalizeEgyptPhone(form.phone))
    if (!res) return
    if (res.outcome) setForm(f => ({ ...f, password: '', confirmPassword: '' }))
    if (res.outcome === 'signed-in') {
      toast('تم إنشاء حسابك وتسجيل الدخول بنجاح')
      goHome(role)
    } else if (res.outcome === 'otp') {
      setCode('')
      setStep(2)
    } else {
      setErrors(res.fieldErrs)
    }
  }

  const submitOtp = async e => {
    e.preventDefault()
    const otp = toLatinDigits(code)
    if (signup.busy || !otp) return
    const ok = await signup.verify(otp)
    if (ok) {
      toast('تم تفعيل حسابك وتسجيل الدخول بنجاح')
      goHome(typeof ok === 'string' ? ok : role)
    }
  }

  return (
    <OnboardingFrame rail={<RegisterRail roleLabel={meta.label} step={step} />}>
      <div className='enter grid gap-6'>
        <div className='flex items-center justify-between gap-3'>
          <div>
            <h1 className='text-[26px] font-semibold text-[#172B2C]'>
              {step === 1 ? `بيانات حساب ${meta.label}` : 'تأكيد رقم الهاتف'}
            </h1>
            <p className='mt-1 text-[15px] text-[#595959]'>
              {step === 1
                ? 'أدخل بياناتك لإنشاء حساب حقيقي على المنصة'
                : <>أدخل رمز التحقق المرسل إلى الرقم <bdi dir='ltr' className='tabular-nums'>{signup.sentPhone}</bdi></>}
            </p>
          </div>
          {step === 1 && (
            <Button type='button' variant='outline' size='sm' onClick={onBackToRole}>
              <ArrowRight className='size-4' aria-hidden='true' />
              تغيير النوع
            </Button>
          )}
        </div>

        {step === 1 ? (
          <RegisterForm meta={meta} isOrg={isOrg} form={form} errors={errors} onChange={onChange} onSubmit={submitForm} busy={signup.busy} error={signup.error} />
        ) : (
          <OtpForm
            code={code}
            onChange={setCode}
            onSubmit={submitOtp}
            onResend={signup.resend}
            onEdit={() => { setStep(1); signup.setError('') }}
            busy={signup.busy}
            resending={signup.resending}
            error={signup.error}
          />
        )}
      </div>
    </OnboardingFrame>
  )
}
