import { Field as FieldPrimitive } from '@base-ui/react/field'
import { ChevronDown } from 'lucide-react'
import { controlClass } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const SIZE_CLASSES = {
  sm: 'h-9 ps-2.5 pe-8 text-[13px]',
  default: 'h-11 ps-3.5 pe-10 text-[15px]',
  lg: 'h-12 ps-4 pe-10 text-[16px]',
}

// Native <select> styled like Input and registered with Field.Control, so it shares
// the label, description, error and invalid/disabled states of the other controls.
function NativeSelect({ className, wrapperClassName, size = 'default', children, ...props }) {
  return (
    <div data-slot='native-select-wrapper' className={cn('relative w-full', wrapperClassName)}>
      <FieldPrimitive.Control
        data-slot='native-select'
        render={<select />}
        className={cn(controlClass, 'cursor-pointer appearance-none', SIZE_CLASSES[size] || SIZE_CLASSES.default, className)}
        {...props}
      >
        {children}
      </FieldPrimitive.Control>
      <ChevronDown
        aria-hidden='true'
        className='pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-[#595959]'
      />
    </div>
  )
}

export { NativeSelect }
