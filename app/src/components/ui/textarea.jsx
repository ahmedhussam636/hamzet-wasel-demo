import { Field as FieldPrimitive } from '@base-ui/react/field'
import { controlClass, unstyledControlClass } from '@/components/ui/input'
import { cn } from '@/lib/utils'

// coss Textarea: a <textarea> registered with Field.Control, so a surrounding <Field> labels it,
// links its FieldDescription/FieldError and reflects the invalid state, exactly like Input.
function Textarea({ className, unstyled = false, ...props }) {
  return (
    <FieldPrimitive.Control
      data-slot='textarea'
      render={<textarea />}
      className={cn(
        unstyled ? unstyledControlClass : controlClass,
        'min-h-[88px] resize-y px-3.5 py-2.5 text-[15px] leading-[1.7]',
        unstyled && 'px-3',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
