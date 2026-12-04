import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { Alert } from '@/components/kit'
import { useToast } from '@/components/toast'
import { useCompleteSignIn } from '@/components/auth/use-complete-sign-in'
import { auth as authApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'

const RESEND_SECONDS = 30

function ResendCountdown({ seconds, onResend }) {
  return (
    <div className='flex flex-wrap items-center gap-x-2 border-t border-[#172B2C]/10 pt-5 text-[14px] text-[#595959]'>
      <span>لم يصلك الرمز؟</span>
      {seconds > 0 ? (
        <span className='inline-flex min-h-10 items-center tabular-nums'>يمكنك طلب رمز جديد بعد {seconds} ثانية</span>
      ) : (
        <button
          type='button'
          onClick={onResend}
          className='inline-flex min-h-10 items-center font-medium text-[#174B4E] underline decoration-[#174B4E]/40 underline-offset-4 hover:text-[#237272]'
        >
          إعادة إرسال الرمز
        </button>
      )}
    </div>
  )
}

const TwoFactorAuthenticationForm = ({ pendingToken, remember = false }) => {
  const completeSignIn = useCompleteSignIn()
  const { toast } = useToast()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [resendSec, setResendSec] = useState(RESEND_SECONDS)

  useEffect(() => {
    if (resendSec <= 0) return undefined
    const timer = setInterval(() => setResendSec(s => Math.max(0, s - 1)), 1000)
    return () => clearInterval(timer)
  }, [resendSec])

  const resend = async () => {
    setResendSec(RESEND_SECONDS)
    try {
      await authApi.twoFactorResend(pendingToken)
      toast('تم طلب رمز تحقق جديد', 'info', { id: 'two-factor-resend' })
    } catch (err) {
      toast(errorMessage(err), 'error', { id: 'two-factor-resend' })
    }
  }

  const submit = async e => {
    e.preventDefault()
    if (submitting || !/^\d{6}$/.test(code)) return
    setSubmitting(true)
    setError('')
    try {
      const response = await authApi.twoFactorVerify(pendingToken, code)
      await completeSignIn(response, { remember })
    } catch (err) {
      setCode('')
      setError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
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
            pattern='^\d*$'
            autoComplete='one-time-code'
            autoFocus
            value={code}
            onChange={v => { setCode(v.replace(/\D/g, '')); setError('') }}
            aria-invalid={!!error}
            aria-describedby={error ? 'otp-error' : undefined}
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

        {error && <div id='otp-error'><Alert tone='error'>{error}</Alert></div>}
      </div>

      <Button size='lg' className='h-12 w-full text-[16px]' type='submit' loading={submitting} disabled={code.length < 6 || submitting}>
        {submitting ? 'جارٍ التحقق…' : 'الدخول'}
      </Button>

      <ResendCountdown seconds={resendSec} onResend={resend} />
    </form>
  )
}

export default TwoFactorAuthenticationForm
