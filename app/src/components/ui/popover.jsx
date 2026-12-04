import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { cn } from '@/lib/utils'

const Popover = PopoverPrimitive.Root
const PopoverTrigger = PopoverPrimitive.Trigger
const PopoverClose = PopoverPrimitive.Close
const PopoverPortal = PopoverPrimitive.Portal

function PopoverPopup({
  className,
  align = 'start',
  side = 'bottom',
  sideOffset = 6,
  children,
  ...props
}) {
  return (
    <PopoverPortal>
      <PopoverPrimitive.Positioner
        align={align}
        side={side}
        sideOffset={sideOffset}
        className='z-50 outline-none'
      >
        <PopoverPrimitive.Popup
          data-slot='popover-popup'
          className={cn(
            'rounded-2xl border border-[#172B2C]/14 bg-white p-3 text-[#172B2C] shadow-[0_12px_32px_rgba(23,43,44,0.14)] transition-[opacity,transform] duration-150 outline-none',
            'data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
            'data-[ending-style]:scale-95 data-[ending-style]:opacity-0',
            className,
          )}
          {...props}
        >
          {children}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPortal>
  )
}

export {
  Popover,
  PopoverTrigger,
  PopoverPortal,
  PopoverPopup,
  PopoverClose,
}
