import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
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
    toast('أعدنا إرسال رمز التحقق. الرمز التجريبي 123456', 'info')
  }

  const submit = e => {
    e.preventDefault()
    if (!user) return navigate('/login')
    if (code !== DEMO_CODE) return setError('الرمز غير صحيح. تحقق من الأرقام الستة وأعد إدخالها')
    sessionStorage.removeItem('hw-pending')
    signIn(user.user_id)
    navigate(HOME[user.role])
  }

  return (
    <form onSubmit={submit} className='grid gap-6'>
      <div className='grid gap-3'>
        <label htmlFor='otp' className='text-[15px] font-medium text-[#172B2C]'>رمز التحقق</label>

        {/* Digits read left to right, as they arrive in the message */}
        <div dir='ltr'>
          <InputOTP
            id='otp'
            maxLength={6}
            inputMode='numeric'
            autoComplete='one-time-code'
            autoFocus
            value={code}
            onChange={v => { setCode(v); setError('') }}
            aria-invalid={!!error}
            aria-describedby='otp-help'
            containerClassName='w-full'
          >
            <InputOTPGroup className='w-full justify-between gap-2 sm:gap-3'>
              {[0, 1, 2, 3, 4, 5].map(i => (
                <InputOTPSlot
                  key={i}
                  index={i}
                  aria-invalid={!!error}
                  className='h-14 w-auto flex-1 rounded-xl border border-[#172B2C]/22 bg-white text-[24px] font-semibold tabular-nums text-[#172B2C] first:rounded-xl last:rounded-xl data-[active=true]:border-[#174B4E] data-[active=true]:ring-[#174B4E]/20 sm:h-16'
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        <div id='otp-help'>
          {error
            ? <Alert tone='error'>{error}</Alert>
            : (
              <p className='text-[14px] text-[#595959]'>
                للتجربة استخدم الرمز <bdi dir='ltr' className='font-semibold tabular-nums text-[#172B2C]'>123456</bdi>
              </p>
            )}
        </div>
      </div>

      <Button size='lg' className='h-12 w-full text-[16px]' type='submit' disabled={code.length < 6}>
        {user ? `الدخول باسم ${user.display_name}` : 'الدخول'}
      </Button>

      <div className='flex flex-wrap items-center gap-x-2 border-t border-[#172B2C]/10 pt-5 text-[14px] text-[#595959]'>
        <span>لم يصلك الرمز؟</span>
        {resendSec > 0 ? (
          <span className='inline-flex min-h-10 items-center tabular-nums'>يمكنك طلب رمز جديد بعد {resendSec} ثانية</span>
        ) : (
          <button
            type='button'
            onClick={resend}
            className='inline-flex min-h-10 items-center font-medium text-[#174B4E] underline decoration-[#174B4E]/40 underline-offset-4 hover:text-[#237272]'
          >
            إعادة إرسال الرمز
          </button>
        )}
      </div>
    </form>
  )
}

export default TwoFactorAuthenticationForm
