import { Link } from 'react-router-dom'
import { Siren } from 'lucide-react'
import { cardClass } from '@/components/kit'
import { cn } from '@/lib/utils'

export function SosShortcut() {
  return (
    <section className={cn(cardClass, 'flex flex-wrap items-center justify-between gap-4 border-danger/25 bg-peach-faint p-5')} aria-labelledby='tool-sos'>
      <div className='flex items-start gap-3.5'>
        <span className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-peach text-clay'>
          <Siren className='size-5' aria-hidden='true' />
        </span>
        <div>
          <h2 id='tool-sos' className='text-[18px] font-semibold text-ink'>نداء الطوارئ (SOS)</h2>
          <p className='mt-1 text-[14px] text-ink-muted'>أدر جهات اتصال الطوارئ وأرسل تنبيهاً فورياً بموقعك عند الحاجة.</p>
        </div>
      </div>
      <Link
        to='/sos'
        className='inline-flex min-h-11 items-center gap-2 rounded-lg bg-clay-solid px-4 text-[15px] font-medium text-white transition-colors hover:bg-clay-deep focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-clay/30'
      >
        <Siren className='size-4' aria-hidden='true' />
        فتح صفحة الطوارئ
      </Link>
    </section>
  )
}
