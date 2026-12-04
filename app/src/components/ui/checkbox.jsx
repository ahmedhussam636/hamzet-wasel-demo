import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox'
import { Check, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

function Checkbox({ className, ...props }) {
  return (
    <CheckboxPrimitive.Root
      data-slot='checkbox'
      className={cn(
        'peer relative inline-flex size-5 shrink-0 items-center justify-center rounded-md border border-[#172B2C]/30 bg-white text-white transition-colors outline-none',
        'hover:border-[#174B4E]',
        'focus-visible:ring-3 focus-visible:ring-[#174B4E]/30',
        'data-[checked]:border-[#174B4E] data-[checked]:bg-[#174B4E]',
        'data-[indeterminate]:border-[#174B4E] data-[indeterminate]:bg-[#174B4E]',
        'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        'aria-invalid:border-[#D93E39]',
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
