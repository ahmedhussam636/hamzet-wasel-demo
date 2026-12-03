import { CheckCircle2, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

// Side rail: the two steps of the sign-up
export function RegisterRail({ roleLabel, step }) {
  return (
    <div className='grid gap-4'>
      <h2 className='text-[20px] font-semibold text-[#172B2C]'>إنشاء حساب {roleLabel}</h2>
      <ol className='grid gap-3 text-[14px]' aria-label='مراحل إنشاء الحساب'>
        <li aria-current={step === 1 ? 'step' : undefined} className={cn('flex items-center gap-2', step === 1 ? 'font-semibold text-[#174B4E]' : 'text-[#595959]')}>
          <CheckCircle2 className={cn('size-4', step > 1 ? 'text-[#174B4E]' : 'text-[#595959]/40')} aria-hidden='true' />
          1. بيانات الحساب الأساسية
        </li>
        <li aria-current={step === 2 ? 'step' : undefined} className={cn('flex items-center gap-2', step === 2 ? 'font-semibold text-[#174B4E]' : 'text-[#595959]')}>
          <ShieldCheck className='size-4' aria-hidden='true' />
          2. تأكيد رقم الهاتف (OTP)
        </li>
      </ol>
      <p className='border-t border-[#172B2C]/10 pt-4 text-[13px] leading-[1.7] text-[#595959]'>
        يتم حفظ حسابك مباشرة على خادم همزة وصل بعد تأكيد رمز الهاتف، لتتمكن من تسجيل الدخول به في أي وقت.
      </p>
    </div>
  )
}
