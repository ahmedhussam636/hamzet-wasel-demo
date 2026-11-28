import { Check, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

export { Alert, Checkbox, Loader, Pagination, PopUp, ProgressBar, Radio, Stepper, Toggle } from './ds'

export const fieldClass =
  'w-full rounded-lg border border-[#172B2C]/20 bg-white px-3.5 py-2 text-[15px] text-[#172B2C] placeholder:text-[#595959] focus:border-[#174B4E] focus:outline-none focus:ring-3 focus:ring-[#174B4E]/15 transition-colors'

export const cardClass = 'rounded-2xl border border-[#172B2C]/14 bg-[#F5E8DF4D] shadow-[0_1px_3px_rgba(23,43,44,0.03)]'

export function MatchScore({ score, size = 54 }) {
  const r = (size - 6) / 2
  const c = 2 * Math.PI * r
  const stroke = score >= 75 ? '#174B4E' : score >= 45 ? '#B6734A' : '#8A3F24'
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
      <span className='text-[11px] text-[#595959]'>توافق</span>
    </div>
  )
}

export function Reasons({ reasons }) {
  return (
    <ul className='grid gap-1.5 sm:grid-cols-2'>
      {reasons.map(r => (
        <li key={r.key} className={cn('flex items-start gap-2 text-[14px]', r.ok ? 'text-[#172B2C]' : 'text-[#595959]')}>
          {r.ok
            ? <Check className='mt-1 size-4 shrink-0 text-[#237272]' strokeWidth={2.2} aria-label='متحقق' />
            : <Minus className='mt-1 size-4 shrink-0 text-[#595959]' strokeWidth={1.5} aria-label='غير متحقق' />}
          <span>{r.label}</span>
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
        'rounded-lg border px-3 py-1.5 text-[14px] font-medium transition-colors focus-visible:ring-3 focus-visible:ring-[#174B4E]/25',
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
    warn: 'bg-[#F9EAE5] text-[#8A3F24] border-[#B6734A]/30',
    info: 'bg-[#E5F2F2] text-[#237272] border-[#237272]/25',
  }
  return <span className={cn('inline-flex items-center rounded-md border px-2.5 py-0.5 text-[13px] font-medium', tones[tone])}>{children}</span>
}

export function PageHeader({ title, description, action }) {
  return (
    <div className='flex flex-wrap items-end justify-between gap-4'>
      <div>
        <h1 className='text-[24px] font-semibold leading-[1.3] text-[#172B2C] sm:text-[28px]'>{title}</h1>
        {description && <p className='mt-1 max-w-2xl text-[15px] text-[#595959]'>{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function Empty({ children }) {
  return <p className='rounded-2xl border border-dashed border-[#172B2C]/22 bg-[#F5E8DF4D] px-5 py-8 text-center text-[15px] text-[#595959]'>{children}</p>
}
