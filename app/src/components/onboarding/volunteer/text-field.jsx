import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

// Labelled input with an optional server error under it (coss Field wires aria-invalid/describedby)
export function TextField({ id, label, error, className, ltr = false, ...props }) {
  return (
    <Field invalid={!!error} className='gap-1.5'>
      <FieldLabel htmlFor={id} className='text-[15px] font-medium'>{label}</FieldLabel>
      <Input
        id={id}
        size='lg'
        dir={ltr ? 'ltr' : undefined}
        className={cn(ltr && 'text-end', className)}
        {...props}
      />
      <FieldError match={!!error}>{error}</FieldError>
    </Field>
  )
}
