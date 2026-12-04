import { Input as InputPrimitive } from '@base-ui/react/input'
import { cn } from '@/lib/utils'

// coss Input on Base UI. Default height is 44px so every field meets the touch-target size.
const SIZE_CLASSES = {
  sm: 'h-9 px-2.5 text-[13px]',
  default: 'h-11 px-3.5 text-[15px]',
  lg: 'h-12 px-4 text-[16px]',
}

// Shared look for every text-like control (Input, Textarea, NativeSelect), including all states:
// hover, focus, invalid (Field `invalid` or aria-invalid), disabled and read-only.
export const controlClass = cn(
  'w-full min-w-0 rounded-lg border border-[#172B2C]/20 bg-white text-[#172B2C] shadow-xs/5 transition-[color,border-color,box-shadow] outline-none',
  'placeholder:text-[#595959]',
  'hover:border-[#172B2C]/32',
  'focus-visible:border-[#174B4E] focus-visible:ring-3 focus-visible:ring-[#174B4E]/15',
  'aria-invalid:border-[#D93E39] aria-invalid:focus-visible:ring-[#D93E39]/18',
  'data-[invalid]:border-[#D93E39] data-[invalid]:focus-visible:ring-[#D93E39]/18',
  'read-only:bg-[#FAF6F2]/60',
  'disabled:cursor-not-allowed disabled:bg-[#FAF6F2] disabled:text-[#172B2C]/60 disabled:opacity-70',
)

export const unstyledControlClass =
  'w-full min-w-0 bg-transparent text-[#172B2C] placeholder:text-[#595959] outline-none disabled:cursor-not-allowed disabled:opacity-60'

function Input({ className, size = 'default', unstyled = false, nativeInput = false, ...props }) {
  const isNumericSize = typeof size === 'number'
  const sizeClass = isNumericSize ? SIZE_CLASSES.default : (SIZE_CLASSES[size] || SIZE_CLASSES.default)
  const cls = unstyled ? cn(unstyledControlClass, className) : cn(controlClass, sizeClass, className)

  // nativeInput skips Field registration, for inputs that must stay invisible to Field (honeypots, file pickers)
  if (nativeInput) {
    return <input data-slot='input' size={isNumericSize ? size : undefined} className={cls} {...props} />
  }

  return <InputPrimitive data-slot='input' size={isNumericSize ? size : undefined} className={cls} {...props} />
}

export { Input }
