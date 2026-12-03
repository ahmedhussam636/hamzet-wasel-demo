import { cardClass } from '@/components/kit'
import { cn } from '@/lib/utils'

// One lead figure, then the breakdown. A count is null while its queue is still loading.
export function DecisionSummary({ orgs, volunteers, reports }) {
  const counts = [
    { label: 'جهات تنتظر الاعتماد', value: orgs },
    { label: 'متطوعون ينتظرون التوثيق', value: volunteers },
    { label: 'بلاغات سلامة مفتوحة', value: reports, alert: reports > 0 },
  ]
  const known = counts.every(c => typeof c.value === 'number')
  const total = counts.reduce((sum, c) => sum + (c.value || 0), 0)
  const show = v => (typeof v === 'number' ? v : '—')

  return (
    <section aria-label='ملخص ما ينتظر القرار' aria-busy={!known} className={`${cardClass} grid gap-6 p-6 md:grid-cols-[minmax(0,220px)_1fr] md:items-center`}>
      <div>
        <p className='text-[15px] text-[#595959]'>بانتظار قرارك</p>
        <p className='mt-1 text-[44px] font-semibold leading-none tabular-nums text-[#172B2C]'>{known ? total : '—'}</p>
      </div>
      <dl className='grid grid-cols-3 gap-4 border-t border-[#172B2C]/10 pt-5 md:border-s md:border-t-0 md:ps-6 md:pt-0'>
        {counts.map(c => (
          <div key={c.label}>
            <dt className='text-[13px] leading-[1.6] text-[#595959] sm:text-[14px]'>{c.label}</dt>
            <dd className={cn('mt-1 text-[20px] font-semibold leading-tight tabular-nums sm:text-[26px]', c.alert ? 'text-[#D93E39]' : 'text-[#172B2C]')}>{show(c.value)}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
