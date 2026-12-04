import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FLOW } from './utils'

export function FlowProgress({ step }) {
  const current = FLOW[Math.min(step, FLOW.length - 1)]
  const done = step >= FLOW.length
  return (
    <div>
      <p className='text-[14px] text-ink-muted'>
        {done
          ? <span className='font-semibold text-brand'>اكتملت كل المراحل</span>
          : <>المرحلة <bdi className='tabular-nums'>{step + 1}</bdi> من <bdi className='tabular-nums'>{FLOW.length}</bdi>: <span className='font-semibold text-ink'>{current}</span></>}
      </p>
      <ol className='mt-2.5 grid grid-cols-5 gap-1.5' aria-label='مراحل الطلب'>
        {FLOW.map((label, i) => {
          const isDone = i < step
          const active = i === step
          return (
            <li key={label} aria-current={active ? 'step' : undefined} className='min-w-0'>
              <span aria-hidden='true' className={cn('block h-1.5 rounded-full', isDone || active ? 'bg-brand-solid' : 'bg-ink/12')} />
              <span className={cn('mt-1.5 hidden items-center gap-1 text-[13px] leading-5 sm:flex', active ? 'font-semibold text-ink' : isDone ? 'text-ink' : 'text-ink-muted')}>
                {isDone && <Check className='size-3.5 shrink-0 text-brand' strokeWidth={2.4} aria-hidden='true' />}
                <span className='truncate'>{label}</span>
              </span>
              <span className='sr-only'>{isDone ? ' مكتملة' : active ? ' المرحلة الحالية' : ''}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
