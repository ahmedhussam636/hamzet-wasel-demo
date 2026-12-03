import { Check } from 'lucide-react'
import { APPLICATION_STATUS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { APPLICATION_STEPS } from './utils'

// One track per application: done steps teal with a check, current step named, later steps grey
export function StatusTrack({ status, title }) {
  const at = Math.max(0, APPLICATION_STEPS.indexOf(status))
  return (
    <ol className='grid grid-cols-4 gap-2' aria-label={`مراحل طلب ${title}`}>
      {APPLICATION_STEPS.map((s, i) => {
        const done = i < at
        const current = i === at
        return (
          <li key={s} aria-current={current ? 'step' : undefined} className='grid gap-2'>
            <span aria-hidden='true' className={cn('h-1.5 rounded-full', i <= at ? 'bg-[#174B4E]' : 'bg-[#172B2C]/10')} />
            <span className={cn('flex items-center gap-1 text-[13px] leading-[1.5]', current ? 'font-semibold text-[#174B4E]' : done ? 'text-[#172B2C]' : 'text-[#595959]')}>
              {done && <Check className='size-3.5 shrink-0 text-[#174B4E]' strokeWidth={2.4} aria-hidden='true' />}
              {APPLICATION_STATUS[s]}
              <span className='sr-only'>{done ? '، مكتملة' : current ? '، المرحلة الحالية' : '، لم تبدأ بعد'}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
