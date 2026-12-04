import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

// An illustrative listing (not a real job) drawn with the settings the person just chose
const EXAMPLE = { title: 'عنوان وظيفة للتوضيح', org: 'اسم الشركة، المدينة' }

export function DisplayPreview({ preset, needed }) {
  const hc = preset.highContrast
  const ink = 'var(--hw-ink)'
  const sub = hc ? 'var(--hw-ink)' : 'var(--hw-ink-muted)'
  const line = hc ? 'var(--hw-ink)' : 'color-mix(in oklab, var(--hw-ink) 14%, transparent)'
  const shown = needed.slice(0, 3)

  return (
    <div aria-hidden='true' className='rounded-2xl border bg-surface p-5' style={{ fontSize: preset.fontSize, borderColor: line, borderWidth: hc ? 2 : 1 }}>
      <p style={{ fontSize: '0.75em', color: sub, marginBottom: '0.5em' }}>مثال توضيحي</p>
      <p style={{ fontSize: '1.125em', fontWeight: 600, color: ink, lineHeight: 1.4 }}>{EXAMPLE.title}</p>
      <p style={{ fontSize: '0.8125em', color: sub, marginTop: '0.25em' }}>{EXAMPLE.org}</p>

      {shown.length > 0 && (
        <ul className='grid' style={{ gap: '0.5em', marginTop: '1em' }}>
          {shown.map(a => (
            <li key={a.id ?? a.key} className='flex items-center' style={{ gap: '0.5em', fontSize: '0.875em', color: ink }}>
              <Check style={{ width: '1.1em', height: '1.1em', color: 'var(--hw-brand)' }} strokeWidth={2.5} />
              <span>{a.name}</span>
            </li>
          ))}
        </ul>
      )}

      <span
        className='inline-flex items-center justify-center rounded-lg bg-brand-solid font-medium text-white'
        style={{ marginTop: '1.25em', minHeight: preset.largeTargets ? 48 : 36, paddingInline: preset.largeTargets ? '1.5em' : '1em', fontSize: '0.875em', outline: hc ? '2px solid #000' : 'none', outlineOffset: 2 }}
      >
        تقديم الآن
      </span>
    </div>
  )
}

export function SettingRow({ label, value, on }) {
  return (
    <div className='flex items-baseline justify-between gap-3 border-b border-ink/10 py-2.5 last:border-b-0'>
      <dt className='text-[14px] text-ink-muted'>{label}</dt>
      <dd className={cn('text-[14px]', on ? 'font-semibold text-brand' : 'text-ink')}>{value}</dd>
    </div>
  )
}
