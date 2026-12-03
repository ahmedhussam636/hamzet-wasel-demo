import { cn } from '@/lib/utils'
import { bigField } from './utils'

// Labelled input with an optional server error under it
export function TextField({ id, label, error, className, ltr = false, ...props }) {
  const errId = `${id}-err`
  return (
    <div className='grid gap-1.5'>
      <label htmlFor={id} className='text-[15px] font-medium'>{label}</label>
      <input
        id={id}
        dir={ltr ? 'ltr' : undefined}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? errId : undefined}
        className={cn(bigField, ltr && 'text-end', className)}
        {...props}
      />
      {error && <p id={errId} className='text-[13px] text-[#D93E39]'>{error}</p>}
    </div>
  )
}
