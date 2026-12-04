import { Progress as ProgressPrimitive } from '@base-ui/react/progress'
import { cn } from '@/lib/utils'

// coss Progress on Base UI. value={null} renders the indeterminate state (unknown duration).
function Progress({ className, children, ...props }) {
  return (
    <ProgressPrimitive.Root
      data-slot='progress'
      className={cn('flex w-full flex-col gap-2', className)}
      {...props}
    >
      {children || (
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      )}
    </ProgressPrimitive.Root>
  )
}

function ProgressTrack({ className, ...props }) {
  return (
    <ProgressPrimitive.Track
      data-slot='progress-track'
      className={cn('relative h-2 w-full overflow-hidden rounded-full bg-brand/12', className)}
      {...props}
    />
  )
}

function ProgressIndicator({ className, ...props }) {
  return (
    <ProgressPrimitive.Indicator
      data-slot='progress-indicator'
      className={cn(
        'h-full rounded-full bg-brand-solid transition-[width] duration-300 ease-out',
        'data-[complete]:bg-brand-solid',
        'data-[indeterminate]:w-2/5 data-[indeterminate]:animate-[hw-upload-bar_1.2s_ease-in-out_infinite] motion-reduce:data-[indeterminate]:animate-none',
        className,
      )}
      {...props}
    />
  )
}

function ProgressLabel({ className, ...props }) {
  return (
    <ProgressPrimitive.Label
      data-slot='progress-label'
      className={cn('text-[14px] font-medium text-ink', className)}
      {...props}
    />
  )
}

function ProgressValue({ className, ...props }) {
  return (
    <ProgressPrimitive.Value
      data-slot='progress-value'
      className={cn('text-[13px] font-medium text-ink-muted tabular-nums', className)}
      {...props}
    />
  )
}

export {
  Progress,
  ProgressTrack,
  ProgressIndicator,
  ProgressLabel,
  ProgressValue,
}
