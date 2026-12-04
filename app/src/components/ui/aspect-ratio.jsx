import { cn } from '@/lib/utils'

function AspectRatio({ ratio = 1, className, style, ...props }) {
  return (
    <div
      data-slot='aspect-ratio'
      style={{ aspectRatio: String(ratio), '--ratio': ratio, ...style }}
      className={cn('relative w-full overflow-hidden', className)}
      {...props}
    />
  )
}

export { AspectRatio }
