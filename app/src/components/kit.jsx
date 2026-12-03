import { useState } from 'react'
import { Check, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { safeUrl } from '@/lib/api/client'

export { Alert, Checkbox, Loader, Pagination, PopUp, ProgressBar, Radio, Stepper, Toggle } from './ds'

export const fieldClass =
  'min-h-11 w-full rounded-lg border border-[#172B2C]/20 bg-white px-3.5 py-2 text-[15px] text-[#172B2C] placeholder:text-[#595959] focus:border-[#174B4E] focus:outline-none focus:ring-3 focus:ring-[#174B4E]/15 transition-colors'

// White surface with a hairline; the sand tint (#FAF6F2) is kept for quiet side panels only
export const cardClass = 'rounded-2xl border border-[#172B2C]/12 bg-white'
export const panelClass = 'rounded-2xl bg-[#FAF6F2]'

export function MatchScore({ score, size = 54 }) {
  const r = (size - 6) / 2
  const c = 2 * Math.PI * r
  const stroke = score >= 75 ? '#174B4E' : score >= 45 ? '#237272' : '#E14A22'
  return (
    <div className='flex flex-col items-center gap-0.5' role='img' aria-label={`نسبة التوافق ${score}٪`}>
      <div className='relative rounded-full bg-white' style={{ width: size, height: size }}>
        <svg width={size} height={size} className='-rotate-90'>
          <circle cx={size / 2} cy={size / 2} r={r} fill='none' stroke='#172B2C18' strokeWidth='3.5' />
          <circle
            cx={size / 2} cy={size / 2} r={r} fill='none' stroke={stroke} strokeWidth='3.5' strokeLinecap='round'
            strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)}
            style={{ transition: 'stroke-dashoffset 400ms var(--ease-out-soft)' }}
          />
        </svg>
        <span className='absolute inset-0 grid place-items-center text-[13px] font-semibold tabular-nums text-[#172B2C]'>{score}٪</span>
      </div>
      <span className='text-[13px] text-[#595959]'>توافق</span>
    </div>
  )
}

export function Reasons({ reasons }) {
  return (
    <ul className='grid gap-2'>
      {reasons.map(r => (
        <li key={r.key} className={cn('flex items-start gap-2 text-[14px]', r.ok ? 'text-[#172B2C]' : 'text-[#595959]')}>
          {r.ok
            ? <Check className='mt-1 size-4 shrink-0 text-[#237272]' strokeWidth={2.2} aria-hidden='true' />
            : <Minus className='mt-1 size-4 shrink-0 text-[#595959]' strokeWidth={1.75} aria-hidden='true' />}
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
        'min-h-10 rounded-lg border px-4 py-2 text-[15px] font-medium transition-colors focus-visible:ring-3 focus-visible:ring-[#174B4E]/25',
        pressed
          ? 'border-[#174B4E] bg-[#174B4E] text-white'
          : 'border-[#172B2C]/18 bg-white text-[#172B2C] hover:border-[#174B4E]/50 hover:bg-[#E3EFEF]/50',
      )}
    >
      {children}
    </button>
  )
}

export function Tag({ tone = 'plain', children }) {
  const tones = {
    plain: 'bg-white text-[#172B2C] border-[#172B2C]/16',
    ok: 'bg-[#E3EFEF] text-[#174B4E] border-[#237272]/25',
    warn: 'bg-[#FDEDE7] text-[#C8401A] border-[#E14A22]/35',
    info: 'bg-[#E5F2F2] text-[#237272] border-[#237272]/25',
    attention: 'bg-[#FDEDE7] text-[#C8401A] border-[#E14A22]/35',
    danger: 'bg-[#D93E39]/8 text-[#D93E39] border-[#D93E39]/30',
  }
  return <span className={cn('inline-flex items-center rounded-md border px-2.5 py-0.5 text-[13px] font-medium', tones[tone])}>{children}</span>
}

export function PageHeader({ title, description, action }) {
  return (
    <div className='flex flex-wrap items-end justify-between gap-4'>
      <div className='min-w-0'>
        <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>{title}</h1>
        {description && <p className='mt-2 max-w-[60ch] text-[16px] leading-[1.7] text-[#595959]'>{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function Empty({ children }) {
  return <p className='rounded-2xl border border-dashed border-[#172B2C]/22 bg-white px-5 py-10 text-center text-[15px] leading-[1.7] text-[#595959]'>{children}</p>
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
    <span aria-hidden='true' style={{ ...style, fontSize: Math.round(size * 0.38) }} className={cn('flex shrink-0 items-center justify-center rounded-full bg-[#E3EFEF] font-semibold text-[#174B4E]', className)}>
      {user?.display_name?.slice(0, 1)}
    </span>
  )
}
