import { Field as FieldPrimitive } from '@base-ui/react/field'
import { cn } from '@/lib/utils'

// coss Field on Base UI. Pass `invalid` for app-side validation; FieldError with `match`
// then shows the message and is linked to the control through aria-describedby automatically.
function Field({ className, ...props }) {
  return (
    <FieldPrimitive.Root
      data-slot='field'
      className={cn('flex w-full flex-col items-stretch gap-2', className)}
      {...props}
    />
  )
}

function FieldLabel({ className, ...props }) {
  return (
    <FieldPrimitive.Label
      data-slot='field-label'
      className={cn(
        'inline-flex items-center gap-1.5 text-[14px] font-medium leading-snug text-[#172B2C]',
        'data-[disabled]:opacity-55',
        className,
      )}
      {...props}
    />
  )
}

function FieldItem({ className, ...props }) {
  return (
    <FieldPrimitive.Item
      data-slot='field-item'
      className={cn('flex', className)}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }) {
  return (
    <FieldPrimitive.Description
      data-slot='field-description'
      className={cn('text-[13px] leading-[1.55] text-[#595959]', className)}
      {...props}
    />
  )
}

function FieldError({ className, ...props }) {
  return (
    <FieldPrimitive.Error
      data-slot='field-error'
      role='alert'
      className={cn('text-[13px] font-medium leading-[1.55] text-[#D93E39]', className)}
      {...props}
    />
  )
}

// Small "(اختياري)" marker next to a label
function FieldOptional({ className, children = 'اختياري', ...props }) {
  return <span className={cn('text-[12px] font-normal text-[#595959]', className)} {...props}>{children}</span>
}

const FieldControl = FieldPrimitive.Control
const FieldValidity = FieldPrimitive.Validity

export {
  Field,
  FieldLabel,
  FieldItem,
  FieldDescription,
  FieldError,
  FieldOptional,
  FieldControl,
  FieldValidity,
}
