import { useEffect } from 'react'
import { AlertTriangle, Check, CheckCircle2, ChevronLeft, ChevronRight, Info, Minus, Plus, X, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

// 1. Loader (Loader.png) — circular arc spinner in 5 sizes
export function Loader({ size = 'md', className, label = 'جاري التحميل' }) {
  const sizes = { xs: 'size-3.5 border-[2px]', sm: 'size-4 border-[2px]', md: 'size-5 border-[2.5px]', lg: 'size-7 border-[3px]', xl: 'size-9 border-[3.5px]' }
  return (
    <span
      role='status'
      aria-label={label}
      className={cn(
        'inline-block shrink-0 animate-spin rounded-full border-current border-t-transparent',
        sizes[size] || sizes.md,
        className,
      )}
    />
  )
}

// 2. Alert (Alert.png) — soft-tinted and filled variants across 4 semantic tones
export function Alert({ tone = 'info', variant = 'soft', title, children, action, className }) {
  const soft = {
    info: { box: 'bg-[#E5F2F2] border-[#237272]/35 text-[#172B2C]', icon: Info, iconColor: 'text-[#237272]' },
    success: { box: 'bg-[#E3EFEF] border-[#174B4E]/35 text-[#172B2C]', icon: CheckCircle2, iconColor: 'text-[#174B4E]' },
    warning: { box: 'bg-[#F5E8DF] border-[#B6734A]/45 text-[#172B2C]', icon: AlertTriangle, iconColor: 'text-[#8A3F24]' },
    error: { box: 'bg-[#D93E39]/10 border-[#D93E39]/40 text-[#D93E39]', icon: XCircle, iconColor: 'text-[#D93E39]' },
  }
  const filled = {
    info: { box: 'bg-[#237272] border-[#237272] text-white', icon: Info, iconColor: 'text-white' },
    success: { box: 'bg-[#174B4E] border-[#174B4E] text-white', icon: CheckCircle2, iconColor: 'text-white' },
    warning: { box: 'bg-[#B6734A] border-[#B6734A] text-white', icon: AlertTriangle, iconColor: 'text-white' },
    error: { box: 'bg-[#D93E39] border-[#D93E39] text-white', icon: XCircle, iconColor: 'text-white' },
  }
  const cfg = (variant === 'filled' ? filled : soft)[tone] || soft.info
  const Icon = cfg.icon
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex flex-wrap items-start justify-between gap-3 rounded-xl border px-4 py-3 text-[14px]', cfg.box, className)}
    >
      <div className='flex min-w-0 items-start gap-2.5'>
        <Icon className={cn('mt-0.5 size-4 shrink-0', cfg.iconColor)} strokeWidth={1.8} />
        <div className='min-w-0'>
          {title && <p className='font-semibold leading-snug'>{title}</p>}
          <div className={cn(title && 'mt-0.5 opacity-95')}>{children}</div>
        </div>
      </div>
      {action && <div className='shrink-0'>{action}</div>}
    </div>
  )
}

// 3. Checkbox (Checkbox.png) — accessible custom checkbox with hover, focus halo, selected, disabled
export function Checkbox({ id, checked, onChange, label, disabled = false, className }) {
  return (
    <label
      htmlFor={id}
      className={cn(
        'inline-flex cursor-pointer items-start gap-2.5 select-none text-[14px] text-[#172B2C]',
        disabled && 'cursor-not-allowed opacity-50',
        className,
      )}
    >
      <span className='relative mt-0.5 inline-flex size-5 shrink-0 items-center justify-center'>
        <input
          id={id}
          type='checkbox'
          checked={checked}
          disabled={disabled}
          onChange={e => onChange(e.target.checked)}
          className='peer sr-only'
        />
        <span
          aria-hidden='true'
          className={cn(
            'flex size-5 items-center justify-center rounded-[6px] border transition-colors',
            'peer-focus-visible:ring-3 peer-focus-visible:ring-[#174B4E]/30',
            checked
              ? 'border-[#174B4E] bg-[#174B4E] text-white'
              : 'border-[#172B2C]/35 bg-white peer-hover:border-[#174B4E] peer-hover:bg-[#E3EFEF]/50',
          )}
        >
          {checked && <Check className='size-3.5' strokeWidth={2.6} />}
        </span>
      </span>
      {label && <span className='leading-snug'>{label}</span>}
    </label>
  )
}

// 4. Radio (Radio.png) — accessible custom radio with hover, focus halo, selected, disabled
export function Radio({ id, name, checked, onChange, label, disabled = false, className }) {
  return (
    <label
      htmlFor={id}
      className={cn(
        'inline-flex cursor-pointer items-start gap-2.5 select-none text-[14px] text-[#172B2C]',
        disabled && 'cursor-not-allowed opacity-50',
        className,
      )}
    >
      <span className='relative mt-0.5 inline-flex size-5 shrink-0 items-center justify-center'>
        <input
          id={id}
          type='radio'
          name={name}
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          className='peer sr-only'
        />
        <span
          aria-hidden='true'
          className={cn(
            'flex size-5 items-center justify-center rounded-full border transition-colors',
            'peer-focus-visible:ring-3 peer-focus-visible:ring-[#174B4E]/30',
            checked
              ? 'border-[#174B4E] bg-white'
              : 'border-[#172B2C]/35 bg-white peer-hover:border-[#174B4E] peer-hover:bg-[#E3EFEF]/50',
          )}
        >
          {checked && <span className='size-2.5 rounded-full bg-[#174B4E]' />}
        </span>
      </span>
      {label && <span className='leading-snug'>{label}</span>}
    </label>
  )
}

// 5. Toggle (Toggle.png) — pill switch with hover, focus halo, RTL knob translation
export function Toggle({ checked, onChange, label, id, disabled = false }) {
  return (
    <label htmlFor={id} className={cn('flex cursor-pointer items-center justify-between gap-3 select-none', disabled && 'cursor-not-allowed opacity-50')}>
      <span className='text-[14px] text-[#172B2C]'>{label}</span>
      <button
        id={id}
        type='button'
        role='switch'
        disabled={disabled}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:ring-3 focus-visible:ring-[#174B4E]/30',
          checked ? 'bg-[#174B4E] hover:bg-[#237272]' : 'bg-[#172B2C]/22 hover:bg-[#172B2C]/32',
        )}
      >
        <span
          className={cn(
            'inline-block size-4 rounded-full bg-white shadow-xs transition-transform',
            checked ? '-translate-x-6' : '-translate-x-1',
          )}
        />
      </button>
    </label>
  )
}

// 6. Stepper (Stepper.png) — joined [- | +] control with value display
export function Stepper({ value, min = 0, max = 100, step = 1, onChange, label, format = v => v, className }) {
  const canDec = value > min
  const canInc = value < max
  return (
    <div className={cn('flex items-center justify-between gap-3', className)}>
      {label && <span className='text-[14px] text-[#172B2C]'>{label}</span>}
      <div className='inline-flex items-center overflow-hidden rounded-lg border border-[#172B2C]/20 bg-white'>
        <button
          type='button'
          aria-label={`تقليل ${label || ''}`}
          disabled={!canDec}
          onClick={() => canDec && onChange(value - step)}
          className='flex h-8 w-9 items-center justify-center text-[#174B4E] transition-colors hover:bg-[#E3EFEF] disabled:opacity-35'
        >
          <Minus className='size-4' />
        </button>
        <span className='min-w-[52px] border-x border-[#172B2C]/14 px-2 text-center text-[13px] font-semibold tabular-nums text-[#172B2C]'>
          {format(value)}
        </span>
        <button
          type='button'
          aria-label={`زيادة ${label || ''}`}
          disabled={!canInc}
          onClick={() => canInc && onChange(value + step)}
          className='flex h-8 w-9 items-center justify-center text-[#174B4E] transition-colors hover:bg-[#E3EFEF] disabled:opacity-35'
        >
          <Plus className='size-4' />
        </button>
      </div>
    </div>
  )
}

// 7. ProgressBar (Progress Bar.png) — rounded track with tabular percentage label
export function ProgressBar({ value = 0, label, tone = 'primary', className }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)))
  const bar = tone === 'copper' ? 'bg-[#B6734A]' : tone === 'error' ? 'bg-[#D93E39]' : 'bg-[#174B4E]'
  return (
    <div className={cn('grid gap-1.5', className)}>
      {label && (
        <div className='flex items-center justify-between text-[12px]'>
          <span className='text-[#595959]'>{label}</span>
          <span className='font-semibold tabular-nums text-[#172B2C]'>{pct}٪</span>
        </div>
      )}
      <div
        role='progressbar'
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'نسبة التقدم'}
        className='h-2 w-full overflow-hidden rounded-full bg-[#172B2C]/12'
      >
        <div className={cn('h-full rounded-full transition-[width] duration-300 ease-out', bar)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

// 8. Pagination (Pagination.png) — circular page buttons with RTL prev/next chevrons
export function Pagination({ page, totalPages, onChange, className }) {
  if (totalPages <= 1) return null
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  return (
    <nav aria-label='التنقل بين الصفحات' className={cn('flex items-center justify-center gap-1.5 pt-2', className)}>
      <button
        type='button'
        aria-label='الصفحة السابقة'
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className='flex size-9 items-center justify-center rounded-full text-[#174B4E] transition-colors hover:bg-[#E3EFEF] focus-visible:ring-2 focus-visible:ring-[#174B4E]/40 disabled:opacity-35'
      >
        <ChevronRight className='size-4' />
      </button>

      {pages.map(n => (
        <button
          key={n}
          type='button'
          aria-current={n === page ? 'page' : undefined}
          onClick={() => onChange(n)}
          className={cn(
            'flex size-9 items-center justify-center rounded-full text-[14px] font-medium tabular-nums transition-colors focus-visible:ring-2 focus-visible:ring-[#174B4E]/40',
            n === page
              ? 'bg-[#174B4E] text-white shadow-2xs'
              : 'text-[#172B2C] hover:bg-[#E3EFEF] hover:text-[#174B4E]',
          )}
        >
          {n}
        </button>
      ))}

      <button
        type='button'
        aria-label='الصفحة التالية'
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className='flex size-9 items-center justify-center rounded-full text-[#174B4E] transition-colors hover:bg-[#E3EFEF] focus-visible:ring-2 focus-visible:ring-[#174B4E]/40 disabled:opacity-35'
      >
        <ChevronLeft className='size-4' />
      </button>
    </nav>
  )
}

// 9. PopUp (Pop-Up.png) — focused accessible modal dialog with Escape close
export function PopUp({ open, onClose, title, description, children, actions }) {
  useEffect(() => {
    if (!open) return
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
      <div className='fixed inset-0 bg-[#172B2C]/40 backdrop-blur-[2px]' onClick={onClose} aria-hidden='true' />
      <div
        role='dialog'
        aria-modal='true'
        aria-labelledby='popup-title'
        className='enter relative z-10 w-full max-w-md rounded-2xl border border-[#172B2C]/15 bg-white p-6 shadow-2xl'
      >
        <button
          type='button'
          onClick={onClose}
          aria-label='إغلاق النافذة'
          className='absolute end-4 top-4 rounded-lg p-1.5 text-[#595959] transition-colors hover:bg-[#F5E8DF] hover:text-[#172B2C]'
        >
          <X className='size-4' />
        </button>
        <div className='text-center'>
          <h2 id='popup-title' className='text-[18px] font-semibold text-[#172B2C]'>{title}</h2>
          {description && <p className='mt-2 text-[14px] leading-relaxed text-[#595959]'>{description}</p>}
        </div>
        {children && <div className='mt-4'>{children}</div>}
        {actions && <div className='mt-5 flex flex-wrap justify-center gap-2.5'>{actions}</div>}
      </div>
    </div>
  )
}
