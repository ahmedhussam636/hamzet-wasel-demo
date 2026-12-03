import { CheckCircle2 } from 'lucide-react'
import { Alert } from '@/components/kit'
import { cn } from '@/lib/utils'
import { headingClass, introClass } from './utils'

// A receipt of what was set. rows = [[label, value], ...]
export function StepDone({ rows, failedSaves }) {
  return (
    <div className='grid gap-8'>
      <header>
        <CheckCircle2 className='size-10 text-[#174B4E]' strokeWidth={1.75} aria-hidden='true' />
        <h1 className={cn(headingClass, 'mt-4')}>تم إنشاء حسابك</h1>
        <p className={introClass}>هذا ما ضبطناه لك، ويمكنك تغيير أي شيء منه من الإعدادات.</p>
      </header>

      {failedSaves > 0 && (
        <Alert tone='warning'>تم إنشاء الحساب، لكن تعذر حفظ بعض تفضيلاتك الآن. يمكنك ضبطها من الإعدادات.</Alert>
      )}

      <dl className='rounded-2xl border border-[#172B2C]/12 px-5 py-2'>
        {rows.map(([k, v]) => (
          <div key={k} className='grid gap-1 border-b border-[#172B2C]/10 py-3 last:border-b-0 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-4'>
            <dt className='text-[14px] text-[#595959]'>{k}</dt>
            <dd className='text-[15px] text-[#172B2C]'>{v}</dd>
          </div>
        ))}
      </dl>

      <p className='text-[15px] leading-[1.7] text-[#172B2C]'>
        الخطوة التالية: أضف نبذة عنك ومهاراتك، فهي جزء من حساب توافقك مع كل وظيفة.
      </p>
    </div>
  )
}
