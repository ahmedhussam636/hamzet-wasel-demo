import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox'
import { Check, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

function Checkbox({ className, ...props }) {
  return (
    <CheckboxPrimitive.Root
      data-slot='checkbox'
      className={cn(
        'peer relative inline-flex size-5 shrink-0 items-center justify-center rounded-md border border-ink/30 bg-surface text-white transition-colors outline-none',
        'hover:border-brand',
        'focus-visible:ring-3 focus-visible:ring-brand/30',
        'data-[checked]:border-brand data-[checked]:bg-brand-solid',
        'data-[indeterminate]:border-brand data-[indeterminate]:bg-brand-solid',
        'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        'aria-invalid:border-danger',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot='checkbox-indicator'
        className='flex items-center justify-center text-current data-[unchecked]:hidden'
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>
            {state.indeterminate ? (
              <Minus className='size-3.5' strokeWidth={2.5} aria-hidden='true' />
            ) : (
              <Check className='size-3.5' strokeWidth={2.5} aria-hidden='true' />
            )}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
