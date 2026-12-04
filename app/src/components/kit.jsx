import { useState } from 'react'
import { Check, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { safeUrl } from '@/lib/api/client'

export { Alert, Checkbox, Loader, Pagination, PopUp, ProgressBar, Radio, Stepper, Toggle } from './ds'

// White surface with a hairline; the sand tint (#FAF6F2) is kept for quiet side panels only
export const cardClass = 'rounded-2xl border border-ink/12 bg-surface'
export const panelClass = 'rounded-2xl bg-sand'

export function MatchScore({ score, size = 54 }) {
  const r = (size - 6) / 2
  const c = 2 * Math.PI * r
  const stroke = score >= 75 ? 'var(--hw-brand)' : score >= 45 ? 'var(--hw-brand-2)' : 'var(--hw-copper)'
  return (
    <div className='flex flex-col items-center gap-0.5' role='img' aria-label={`نسبة التوافق ${score}٪`}>
      <div className='relative rounded-full bg-surface' style={{ width: size, height: size }}>
        <svg width={size} height={size} className='-rotate-90'>
          <circle cx={size / 2} cy={size / 2} r={r} fill='none' stroke='color-mix(in oklab, var(--hw-ink) 10%, transparent)' strokeWidth='3.5' />
          <circle
            cx={size / 2} cy={size / 2} r={r} fill='none' stroke={stroke} strokeWidth='3.5' strokeLinecap='round'
            strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)}
            style={{ transition: 'stroke-dashoffset 400ms var(--ease-out-soft)' }}
          />
        </svg>
        <span className='absolute inset-0 grid place-items-center text-[13px] font-semibold tabular-nums text-ink'>{score}٪</span>
      </div>
      <span className='text-[13px] text-ink-muted'>توافق</span>
    </div>
  )
}

export function Reasons({ reasons }) {
  return (
    <ul className='grid gap-2'>
      {reasons.map(r => (
        <li key={r.key} className={cn('flex items-start gap-2 text-[14px]', r.ok ? 'text-ink' : 'text-ink-muted')}>
          {r.ok
            ? <Check className='mt-1 size-4 shrink-0 text-brand-2' strokeWidth={2.2} aria-hidden='true' />
            : <Minus className='mt-1 size-4 shrink-0 text-ink-muted' strokeWidth={1.75} aria-hidden='true' />}
          <span><span className='sr-only'>{r.ok ? 'متحقق: ' : 'غير متحقق: '}</span>{r.label}</span>
        </li>
      ))}
    </ul>
  )
}

export function Chip({ pressed, onClick, children }) {
  return (
    <button
      type='button'
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        'min-h-10 rounded-lg border px-4 py-2 text-[15px] font-medium transition-colors focus-visible:ring-3 focus-visible:ring-brand/25',
        pressed
          ? 'border-brand bg-brand-solid text-white'
          : 'border-ink/18 bg-surface text-ink hover:border-brand/50 hover:bg-mint/50',
      )}
    >
      {children}
    </button>
  )
}

export function Tag({ tone = 'plain', children }) {
  const tones = {
    plain: 'bg-surface text-ink border-ink/16',
    ok: 'bg-mint text-brand border-brand-2/25',
    warn: 'bg-peach text-clay border-copper/35',
    info: 'bg-sky text-brand-2 border-brand-2/25',
    attention: 'bg-peach text-clay border-copper/35',
    danger: 'bg-danger/8 text-danger border-danger/30',
  }
  return <span className={cn('inline-flex items-center rounded-md border px-2.5 py-0.5 text-[13px] font-medium', tones[tone])}>{children}</span>
}

export function PageHeader({ title, description, action }) {
  return (
    <div className='flex flex-wrap items-end justify-between gap-4'>
      <div className='min-w-0'>
        <h1 className='text-[26px] font-semibold leading-[1.35] text-ink sm:text-[30px]'>{title}</h1>
        {description && <p className='mt-2 max-w-[60ch] text-[16px] leading-[1.7] text-ink-muted'>{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function Empty({ children }) {
  return <p className='rounded-2xl border border-dashed border-ink/22 bg-surface px-5 py-10 text-center text-[15px] leading-[1.7] text-ink-muted'>{children}</p>
}

// The person's photo when they added one, otherwise their initial on a soft teal disc
export function UserAvatar({ user, size = 48, className }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const style = { width: size, height: size }
  const src = safeUrl(user?.avatar)
  if (src && failedSrc !== src) {
    return (
      <img
        src={src}
        alt=''
        aria-hidden='true'
        style={style}
        onError={() => setFailedSrc(src)}
        className={cn('shrink-0 rounded-full object-cover', className)}
      />
    )
  }
  return (
    <span aria-hidden='true' style={{ ...style, fontSize: Math.round(size * 0.38) }} className={cn('flex shrink-0 items-center justify-center rounded-full bg-mint font-semibold text-brand', className)}>
      {user?.display_name?.slice(0, 1)}
    </span>
  )
}
