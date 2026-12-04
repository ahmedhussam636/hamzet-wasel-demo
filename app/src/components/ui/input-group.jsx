import { cva } from 'class-variance-authority'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

// coss InputGroup: one bordered box holding an Input/Textarea plus addons (icons, text, buttons).
// The group carries every state of its control: focus, invalid, disabled.
function InputGroup({ className, ...props }) {
  return (
    <div
      data-slot='input-group'
      role='group'
      className={cn(
        'relative flex w-full min-w-0 items-center rounded-lg border border-[#172B2C]/20 bg-white text-[#172B2C] shadow-xs/5 transition-[border-color,box-shadow]',
        'hover:border-[#172B2C]/32',
        'has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:flex-col',
        'has-[[data-slot=input]:focus-visible,[data-slot=textarea]:focus-visible]:border-[#174B4E] has-[[data-slot=input]:focus-visible,[data-slot=textarea]:focus-visible]:ring-3 has-[[data-slot=input]:focus-visible,[data-slot=textarea]:focus-visible]:ring-[#174B4E]/15',
        'has-[[aria-invalid=true]]:border-[#D93E39] has-[[data-invalid]]:border-[#D93E39] has-[[aria-invalid=true]:focus-visible]:ring-[#D93E39]/18',
        'has-[[data-slot=input]:disabled,[data-slot=textarea]:disabled]:cursor-not-allowed has-[[data-slot=input]:disabled,[data-slot=textarea]:disabled]:bg-[#FAF6F2] has-[[data-slot=input]:disabled,[data-slot=textarea]:disabled]:opacity-70',
        className,
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  'flex shrink-0 items-center justify-center gap-1.5 text-[14px] text-[#595959] select-none [&_svg:not([class*="size-"])]:size-4',
  {
    variants: {
      align: {
        'inline-start': 'order-first ps-3 pe-0.5',
        'inline-end': 'order-last pe-1.5 ps-0.5',
        'block-start': 'order-first w-full justify-start border-b border-[#172B2C]/10 px-3 py-2',
        'block-end': 'order-last w-full justify-start border-t border-[#172B2C]/10 px-3 py-2',
      },
    },
    defaultVariants: { align: 'inline-start' },
  },
)

// Clicking empty addon space focuses the control, as coss does
function InputGroupAddon({ className, align = 'inline-start', onMouseDown, ...props }) {
  return (
    <div
      data-slot='input-group-addon'
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onMouseDown={e => {
        onMouseDown?.(e)
        if (e.target.closest('button, a, select, input, textarea')) return
        const control = e.currentTarget.parentElement?.querySelector('input, textarea')
        if (control) {
          e.preventDefault()
          control.focus()
        }
      }}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }) {
  return (
    <span
      data-slot='input-group-text'
      className={cn('inline-flex items-center gap-1.5 text-[14px] text-[#595959] [&_svg:not([class*="size-"])]:size-4', className)}
      {...props}
    />
  )
}

const INPUT_SIZES = {
  sm: 'h-9 text-[13px]',
  default: 'h-11 text-[15px]',
  lg: 'h-12 text-[16px]',
}

function InputGroupInput({ className, size = 'default', ...props }) {
  return <Input unstyled className={cn('flex-1 px-3', INPUT_SIZES[size] || INPUT_SIZES.default, className)} {...props} />
}

function InputGroupTextarea({ className, ...props }) {
  return <Textarea unstyled className={cn('flex-1 resize-y', className)} {...props} />
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
}
