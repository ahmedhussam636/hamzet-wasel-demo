import { Input as ArcInput } from '@/components/arc/input/input'
import { cn } from '@/lib/utils'

// Labelled text field on the uiarc Input: label, optional hint, and an error that
// animates in under it (aria-invalid / aria-describedby are wired by the component).
// ltr: for emails, links and codes, which read left to right inside the RTL layout.
export function TextField({ id, label, hint, error, ltr = false, className, inputClassName, ...props }) {
  return (
    <div className={cn('min-w-0', className)}>
      <ArcInput
        id={id}
        label={label}
        description={hint}
        error={error || undefined}
        dir={ltr ? 'ltr' : props.dir}
        className={cn(ltr && 'text-end', inputClassName)}
        {...props}
      />
    </div>
  )
}
