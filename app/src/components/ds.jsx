import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Info, Minus, Plus, X, XCircle } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Checkbox as BaseCheckbox } from '@/components/ui/checkbox'
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '@/components/ui/progress'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

// 1. Loader — backed by Base UI / coss Spinner in 5 sizes
export function Loader({ size = 'md', className, label = 'جاري التحميل' }) {
  const sizes = { xs: 'size-3.5', sm: 'size-4', md: 'size-5', lg: 'size-7', xl: 'size-9' }
  return (
    <Spinner
      aria-label={label}
      className={cn(sizes[size] || sizes.md, className)}
    />
  )
}

// 2. Alert (Alert.png) — soft-tinted and filled variants across 4 semantic tones
export function Alert({ tone = 'info', variant = 'soft', title, children, action, className }) {
  const soft = {
    info: { box: 'bg-[#E5F2F2] border-[#237272]/35 text-[#172B2C]', icon: Info, iconColor: 'text-[#237272]' },
    success: { box: 'bg-[#E3EFEF] border-[#174B4E]/35 text-[#172B2C]', icon: CheckCircle2, iconColor: 'text-[#174B4E]' },
    warning: { box: 'bg-[#FDEDE7] border-[#C8401A]/30 text-[#172B2C]', icon: AlertTriangle, iconColor: 'text-[#C8401A]' },
    error: { box: 'bg-[#D93E39]/10 border-[#D93E39]/40 text-[#D93E39]', icon: XCircle, iconColor: 'text-[#D93E39]' },
  }
  const filled = {
    info: { box: 'bg-[#237272] border-[#237272] text-white', icon: Info, iconColor: 'text-white' },
    success: { box: 'bg-[#174B4E] border-[#174B4E] text-white', icon: CheckCircle2, iconColor: 'text-white' },
    warning: { box: 'bg-[#C8401A] border-[#C8401A] text-white', icon: AlertTriangle, iconColor: 'text-white' },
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
        <Icon className={cn('mt-0.5 size-4 shrink-0', cfg.iconColor)} strokeWidth={1.75} />
        <div className='min-w-0'>
          {title && <p className='font-semibold leading-snug'>{title}</p>}
          <div className={cn(title && 'mt-0.5 opacity-95')}>{children}</div>
        </div>
      </div>
      {action && <div className='shrink-0'>{action}</div>}
    </div>
  )
}

// 3. Checkbox — coss Checkbox (@base-ui/react/checkbox) with label, optional description,
// and the checked / unchecked / indeterminate / disabled / invalid states
export function Checkbox({ id, checked, indeterminate, onChange, label, description, disabled = false, invalid = false, required, name, className }) {
  const descId = description && id ? `${id}-desc` : undefined
  return (
    <label
      htmlFor={id}
      className={cn(
        'inline-flex cursor-pointer items-start gap-2.5 select-none text-[14px] text-[#172B2C]',
        disabled && 'cursor-not-allowed opacity-50',
        className,
      )}
    >
      <BaseCheckbox
        id={id}
        name={name}
        checked={checked}
        indeterminate={indeterminate}
        disabled={disabled}
        required={required}
        aria-invalid={invalid || undefined}
        aria-describedby={descId}
        onCheckedChange={next => onChange?.(Boolean(next))}
        className='mt-0.5'
      />
      {(label || description) && (
        <span className='grid gap-0.5'>
          {label && <span className='leading-snug'>{label}</span>}
          {description && <span id={descId} className='text-[13px] leading-[1.55] text-[#595959]'>{description}</span>}
        </span>
      )}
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
    <label htmlFor={id} className={cn('flex min-h-11 cursor-pointer items-center justify-between gap-3 select-none', disabled && 'cursor-not-allowed opacity-50')}>
      <span className='text-[15px] text-[#172B2C]'>{label}</span>
      <button
        id={id}
        type='button'
        role='switch'
        disabled={disabled}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors focus-visible:ring-3 focus-visible:ring-[#174B4E]/30',
          checked ? 'justify-end bg-[#174B4E] hover:bg-[#237272]' : 'justify-start bg-[#172B2C]/22 hover:bg-[#172B2C]/32',
        )}
      >
        <span
          className='inline-block size-5 rounded-full bg-white shadow-xs'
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
          className='flex size-10 items-center justify-center text-[#174B4E] transition-colors hover:bg-[#E3EFEF] disabled:opacity-35'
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
          className='flex size-10 items-center justify-center text-[#174B4E] transition-colors hover:bg-[#E3EFEF] disabled:opacity-35'
        >
          <Plus className='size-4' />
        </button>
      </div>
    </div>
  )
}

// 7. ProgressBar — backed by @base-ui/react/progress
export function ProgressBar({ value = 0, label, tone = 'primary', className }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)))
  const bar = tone === 'copper' ? 'bg-[#E14A22]' : tone === 'error' ? 'bg-[#D93E39]' : 'bg-[#174B4E]'
  return (
    <Progress value={pct} aria-label={label || 'نسبة التقدم'} className={cn('gap-1.5', className)}>
      {label && (
        <div className='flex items-center justify-between gap-2 text-[12px]'>
          <ProgressLabel className='text-[12px] font-normal text-[#595959]'>{label}</ProgressLabel>
          <ProgressValue className='text-[12px] font-semibold text-[#172B2C]'>
            {() => `${pct}٪`}
          </ProgressValue>
        </div>
      )}
      <ProgressTrack>
        <ProgressIndicator className={bar} />
      </ProgressTrack>
    </Progress>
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
        className='flex size-10 items-center justify-center rounded-full text-[#174B4E] transition-colors hover:bg-[#E3EFEF] focus-visible:ring-2 focus-visible:ring-[#174B4E]/40 disabled:opacity-35'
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
            'flex size-10 items-center justify-center rounded-full text-[14px] font-medium tabular-nums transition-colors focus-visible:ring-2 focus-visible:ring-[#174B4E]/40',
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
        className='flex size-10 items-center justify-center rounded-full text-[#174B4E] transition-colors hover:bg-[#E3EFEF] focus-visible:ring-2 focus-visible:ring-[#174B4E]/40 disabled:opacity-35'
      >
        <ChevronLeft className='size-4' />
      </button>
    </nav>
  )
}

// 9. PopUp — backed by @base-ui/react/alert-dialog
export function PopUp({ open, onClose, title, description, children, actions }) {
  return (
    <AlertDialog open={Boolean(open)} onOpenChange={next => { if (!next) onClose?.() }}>
      <AlertDialogPopup>
        <button
          type='button'
          onClick={onClose}
          aria-label='إغلاق النافذة'
          className='absolute end-4 top-4 rounded-lg p-1.5 text-[#595959] transition-colors hover:bg-[#FAF6F2] hover:text-[#172B2C]'
        >
          <X className='size-4' aria-hidden='true' />
        </button>
        <AlertDialogHeader className='pe-7'>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
        </AlertDialogHeader>
        {children && <div>{children}</div>}
        {actions && <AlertDialogFooter>{actions}</AlertDialogFooter>}
      </AlertDialogPopup>
    </AlertDialog>
  )
}
