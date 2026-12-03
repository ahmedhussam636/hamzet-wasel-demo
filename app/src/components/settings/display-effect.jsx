import { cn } from '@/lib/utils'
import { hintClass, legendClass } from './utils'

// An illustrative listing (not a real job) drawn with the display settings applied on this device
const EXAMPLE = { title: 'عنوان وظيفة للتوضيح', org: 'اسم الشركة، المدينة' }

export function DisplayEffect({ resolved }) {
  const hc = resolved.highContrast
  const ink = hc ? '#000000' : '#172B2C'
  const sub = hc ? '#172B2C' : '#595959'
  const rows = [
    ['حجم الخط', `${resolved.fontSize} بكسل`, resolved.fontSize > 16],
    ['التباين', hc ? 'عالٍ' : 'قياسي', hc],
    ['الأزرار', resolved.largeTargets ? 'أكبر للمس' : 'قياسية', resolved.largeTargets],
    ['الحركة', resolved.reducedMotion ? 'مخفّضة' : 'قياسية', resolved.reducedMotion],
  ]
  return (
    <div className='grid gap-3'>
      <div>
        <h3 className={legendClass}>هكذا تظهر لك المنصة على هذا الجهاز</h3>
        <p className={hintClass}>تتغير طريقة العرض مع نوع الاحتياج، ويمكنك ضبطها يدوياً من زر «الإتاحة» أسفل الشاشة.</p>
      </div>
      <div className='grid items-start gap-5 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]'>
        <div
          aria-hidden='true'
          className='rounded-2xl bg-white p-5'
          style={{ fontSize: resolved.fontSize, border: `${hc ? 2 : 1}px solid ${hc ? '#172B2C' : 'rgba(23,43,44,0.14)'}` }}
        >
          <p style={{ fontSize: '0.75em', color: sub, marginBottom: '0.5em' }}>مثال توضيحي</p>
          <p style={{ fontSize: '1.125em', fontWeight: 600, color: ink, lineHeight: 1.4 }}>{EXAMPLE.title}</p>
          <p style={{ fontSize: '0.8125em', color: sub, marginTop: '0.25em' }}>{EXAMPLE.org}</p>
          <span
            className='inline-flex items-center justify-center rounded-lg bg-[#174B4E] font-medium text-white'
            style={{ marginTop: '1em', minHeight: resolved.largeTargets ? 48 : 36, paddingInline: resolved.largeTargets ? '1.5em' : '1em', fontSize: '0.875em', outline: hc ? '2px solid #000' : 'none', outlineOffset: 2 }}
          >
            تقديم الآن
          </span>
        </div>
        <dl aria-live='polite'>
          {rows.map(([label, value, on]) => (
            <div key={label} className='flex items-baseline justify-between gap-3 border-b border-[#172B2C]/10 py-2.5 last:border-b-0'>
              <dt className='text-[14px] text-[#595959]'>{label}</dt>
              <dd className={cn('text-[14px]', on ? 'font-semibold text-[#174B4E]' : 'text-[#172B2C]')}>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
