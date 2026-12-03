import { AsyncState } from '@/components/async-state'
import { cardClass } from '@/components/kit'
import { cn } from '@/lib/utils'
import { AlertRow } from './alert-row'

// GET /sos/alerts/mine
export function AlertHistory({ state }) {
  return (
    <section className={cn(cardClass, 'grid gap-4 p-5 sm:p-6')} aria-labelledby='sos-history-title'>
      <h2 id='sos-history-title' className='text-[18px] font-semibold text-[#172B2C]'>سجل نداءات الطوارئ السابقة</h2>
      <AsyncState state={state} rows={2} empty='لا توجد نداءات سابقة' loadingLabel='جاري تحميل السجل'>
        {alerts => (
          <ul className='grid gap-3'>
            {alerts.map(a => <AlertRow key={a.id} alert={a} />)}
          </ul>
        )}
      </AsyncState>
    </section>
  )
}
