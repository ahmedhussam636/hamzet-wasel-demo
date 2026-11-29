import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { Alert } from '@/components/kit'
import { useToast } from '@/components/toast'
import { useStore } from '@/lib/store'

// shortcut: fixed demo code, replace with server-side TOTP verification
const DEMO_CODE = '123456'
const HOME = { disabled_user: '/jobs', volunteer: '/volunteer', company: '/company', association: '/association', admin: '/admin' }

const TwoFactorAuthenticationForm = () => {
  const navigate = useNavigate()
  const { db, signIn } = useStore()
  const { toast } = useToast()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [resendSec, setResendSec] = useState(30)
  const pendingId = sessionStorage.getItem('hw-pending')
  const user = db.users.find(u => u.user_id === pendingId)

  useEffect(() => {
    if (resendSec <= 0) return
    const timer = setInterval(() => setResendSec(s => Math.max(0, s - 1)), 1000)
    return () => clearInterval(timer)
  }, [resendSec])

  const resend = () => {
    setResendSec(30)
    toast('تمت إعادة إرسال رمز التحقق (الرمز التجريبي: 123456)', 'info')
  }

  const submit = e => {
    e.preventDefault()
    if (!user) return navigate('/login')
    if (code !== DEMO_CODE) return setError('الرمز غير صحيح، حاول مرة أخرى')
    sessionStorage.removeItem('hw-pending')
    signIn(user.user_id)
    navigate(HOME[user.role])
  }

  return (
    <form onSubmit={submit}>
      <FieldGroup className='gap-4'>
        <Field className='gap-4'>
          <div className='flex items-center justify-between gap-1'>
            <FieldLabel htmlFor='otp' className='text-[15px]'>رمز التحقق</FieldLabel>
            <button
              type='button'
              disabled={resendSec > 0}
              onClick={resend}
              className='text-[13px] font-medium text-[#174B4E] underline underline-offset-4 disabled:cursor-not-allowed disabled:text-[#595959] disabled:no-underline'
            >
              {resendSec > 0 ? `إعادة الإرسال بعد ${resendSec} ث` : 'إعادة إرسال الرمز'}
            </button>
          </div>

          <div dir='ltr'>
            <InputOTP id='otp' maxLength={6} value={code} onChange={v => { setCode(v); setError('') }} aria-invalid={!!error}>
              <InputOTPGroup className='w-full justify-center gap-3 *:data-[slot=input-otp-slot]:rounded-lg *:data-[slot=input-otp-slot]:border'>
                {[0, 1, 2, 3, 4, 5].map(i => (
                  <InputOTPSlot key={i} index={i} className='size-12 text-lg tabular-nums' />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
          {error
            ? <Alert tone='error'>{error}</Alert>
            : <p className='text-[14px] text-[#595959]'>الرمز التجريبي <bdi dir='ltr' className='font-semibold text-[#172B2C] tabular-nums'>123456</bdi></p>}
        </Field>

        <Field>
          <Button size='lg' className='h-11 w-full text-[15px]' type='submit' disabled={code.length < 6}>
            {user ? `الدخول باسم ${user.display_name}` : 'الدخول'}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}

export default TwoFactorAuthenticationForm
