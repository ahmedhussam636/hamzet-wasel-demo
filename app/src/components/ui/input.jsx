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
// Matches the uiarc Input (src/components/arc/input): stronger hairline, the border darkens
// on hover and focus. The brand focus ring is kept on top of it for keyboard users.
export const controlClass = cn(
  'w-full min-w-0 rounded-(--radius-control) border border-(--border-strong) bg-surface text-ink transition-[color,border-color,box-shadow] duration-150 outline-none',
  'placeholder:text-ink-muted',
  'hover:border-ink',
  'focus-visible:border-ink focus-visible:ring-3 focus-visible:ring-brand/15',
  'aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/18',
  'data-[invalid]:border-danger data-[invalid]:focus-visible:ring-danger/18',
  'read-only:bg-sand/60',
  'disabled:cursor-not-allowed disabled:bg-sand disabled:text-ink/60 disabled:opacity-70',
)

export const unstyledControlClass =
  'w-full min-w-0 bg-transparent text-ink placeholder:text-ink-muted outline-none disabled:cursor-not-allowed disabled:opacity-60'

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
