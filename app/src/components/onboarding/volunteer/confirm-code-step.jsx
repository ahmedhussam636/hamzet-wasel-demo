import { Spinner } from '@/components/ui/spinner'
import { OtpCodeInput } from './otp-code-input'
import { StepHeading } from './step-heading'

// Shown when sign-up returned a registration ticket instead of a session: confirm the phone code
export function ConfirmCodeStep({ phone, code, onCodeChange, resendSec, resending, onResend }) {
  return (
    <div className='grid gap-5'>
      <StepHeading title='تأكيد رقم الهاتف'>
        أرسلنا رمز تحقق من 6 أرقام إلى <bdi dir='ltr'>{phone}</bdi> لتأكيد إنشاء الحساب.
      </StepHeading>
      <div className='grid gap-3 rounded-xl border border-[#172B2C]/14 bg-white p-5'>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <p className='text-[14px] font-medium text-[#172B2C]'>أدخل رمز التحقق</p>
          <button
            type='button'
            disabled={resendSec > 0 || resending}
            onClick={onResend}
            className='inline-flex items-center gap-1.5 text-[13px] font-medium text-[#174B4E] underline underline-offset-4 disabled:cursor-not-allowed disabled:text-[#595959] disabled:no-underline'
            aria-busy={resending || undefined}
          >
            {resending && <Spinner className='size-3.5' aria-hidden='true' />}
            {resendSec > 0 ? `إعادة الإرسال بعد ${resendSec} ث` : 'إعادة إرسال الرمز'}
          </button>
        </div>
        <OtpCodeInput value={code} onChange={onCodeChange} />
      </div>
    </div>
  )
}
