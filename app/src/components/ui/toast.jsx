import { Toast as ToastPrimitive } from '@base-ui/react/toast'
import { AlertTriangle, CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

// coss Toast on Base UI: stacked toasts that peek behind each other, expand on hover/focus,
// swipe away, dedupe by id (upsert re-plays a short "re-notify" pulse), and anchored toasts.
const toastManager = ToastPrimitive.createToastManager()
const anchoredToastManager = ToastPrimitive.createToastManager()

const TOAST_ICONS = {
  success: CircleCheck,
  error: CircleAlert,
  info: Info,
  warning: AlertTriangle,
  loading: Spinner,
}

const TOAST_ICON_STYLES = {
  success: 'text-[#174B4E]',
  error: 'text-[#D93E39]',
  info: 'text-[#237272]',
  warning: 'text-[#C8401A]',
  loading: 'text-[#174B4E]',
}

function swipeDirectionFor(position) {
  const vertical = position.startsWith('top') ? 'up' : 'down'
  if (position.includes('center')) return [vertical]
  return [position.includes('left') ? 'left' : 'right', vertical]
}

function ToastViewport({ className, position = 'bottom-left', ...props }) {
  return (
    <ToastPrimitive.Viewport
      data-slot='toast-viewport'
      data-position={position}
      className={cn(
        'fixed z-[60] mx-auto flex w-[calc(100%-var(--toast-inset)*2)] max-w-[380px] outline-none [--toast-inset:--spacing(4)] sm:[--toast-inset:--spacing(6)]',
        'data-[position*=top]:top-(--toast-inset) data-[position*=bottom]:bottom-(--toast-inset)',
        'data-[position*=left]:left-(--toast-inset) data-[position*=right]:right-(--toast-inset)',
        'data-[position*=center]:left-1/2 data-[position*=center]:-translate-x-1/2',
        className,
      )}
      {...props}
    />
  )
}

function Toast({ className, position = 'bottom-left', toast, ...props }) {
  return (
    <ToastPrimitive.Root
      data-slot='toast'
      data-position={position}
      toast={toast}
      swipeDirection={swipeDirectionFor(position)}
      className={cn(
        'absolute z-[calc(1000-var(--toast-index))] h-(--toast-calc-height) w-full rounded-xl border border-[#172B2C]/14 bg-white bg-clip-padding text-[#172B2C] shadow-[0_8px_28px_rgba(23,43,44,0.12)] select-none',
        '[transition:transform_.5s_cubic-bezier(.22,1,.36,1),opacity_.5s,height_.15s]',
        'data-[type=error]:border-[#D93E39]/30 data-[type=error]:bg-[#FFF8F7]',
        'data-[type=warning]:border-[#E14A22]/30 data-[type=warning]:bg-[#FFF9F6]',
        // Anchor to the viewport edge
        'data-[position*=right]:right-0 data-[position*=left]:left-0 data-[position*=center]:left-0',
        'data-[position*=top]:top-0 data-[position*=bottom]:bottom-0',
        // Invisible bridge between expanded toasts so hover is not lost in the gap
        'after:absolute after:left-0 after:h-[calc(var(--toast-gap)+1px)] after:w-full',
        'data-[position*=top]:after:top-full data-[position*=bottom]:after:bottom-full',
        // Stack variables
        '[--toast-calc-height:var(--toast-frontmost-height,var(--toast-height))] [--toast-gap:--spacing(3)] [--toast-peek:--spacing(3)] [--toast-scale:calc(max(0,1-(var(--toast-index)*.1)))] [--toast-shrink:calc(1-var(--toast-scale))]',
        'data-[position*=top]:[--toast-calc-offset-y:calc(var(--toast-offset-y)+var(--toast-index)*var(--toast-gap)+var(--toast-swipe-movement-y))]',
        'data-[position*=bottom]:[--toast-calc-offset-y:calc(var(--toast-offset-y)*-1+var(--toast-index)*var(--toast-gap)*-1+var(--toast-swipe-movement-y))]',
        // Collapsed stack: toasts behind peek and shrink
        'data-[position*=top]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--toast-peek))+(var(--toast-shrink)*var(--toast-calc-height))))_scale(var(--toast-scale))]',
        'data-[position*=bottom]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--toast-peek))-(var(--toast-shrink)*var(--toast-calc-height))))_scale(var(--toast-scale))]',
        'data-[limited]:opacity-0',
        // Expanded stack (hover / focus)
        'data-[expanded]:h-(--toast-height)',
        'data-[position]:data-[expanded]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(var(--toast-calc-offset-y))]',
        // Enter
        'data-[position*=top]:data-[starting-style]:transform-[translateY(calc(-100%-var(--toast-inset)))]',
        'data-[position*=bottom]:data-[starting-style]:transform-[translateY(calc(100%+var(--toast-inset)))]',
        // Exit, following the swipe direction
        'data-[ending-style]:opacity-0',
        'data-[ending-style]:not-data-[limited]:not-data-[swipe-direction]:transform-[translateY(calc(100%+var(--toast-inset)))]',
        'data-[ending-style]:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-100%-var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]',
        'data-[ending-style]:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+100%+var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]',
        'data-[ending-style]:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-100%-var(--toast-inset)))]',
        'data-[ending-style]:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+100%+var(--toast-inset)))]',
        'motion-reduce:transition-none',
        className,
      )}
      {...props}
    />
  )
}

function ToastTitle({ className, ...props }) {
  return (
    <ToastPrimitive.Title
      data-slot='toast-title'
      className={cn('text-[14px] font-medium leading-[1.45] text-[#172B2C]', className)}
      {...props}
    />
  )
}

function ToastDescription({ className, ...props }) {
  return (
    <ToastPrimitive.Description
      data-slot='toast-description'
      className={cn('text-[13px] leading-[1.5] text-[#595959]', className)}
      {...props}
    />
  )
}

function ToastAction({ className, ...props }) {
  return (
    <ToastPrimitive.Action
      data-slot='toast-action'
      className={cn(buttonVariants({ size: 'xs', variant: 'outline' }), 'shrink-0', className)}
      {...props}
    />
  )
}

function ToastClose({ className, ...props }) {
  return (
    <ToastPrimitive.Close
      data-slot='toast-close'
      aria-label='إغلاق الإشعار'
      className={cn(
        'inline-flex size-7 shrink-0 items-center justify-center rounded-md text-[#595959] transition-colors hover:bg-[#172B2C]/8 hover:text-[#172B2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/30',
        className,
      )}
      {...props}
    >
      <X className='size-3.5' aria-hidden='true' />
    </ToastPrimitive.Close>
  )
}

function ToastIcon({ type, className }) {
  const Icon = type ? TOAST_ICONS[type] : null
  if (!Icon) return null
  return (
    <span data-slot='toast-icon' className={cn('mt-0.5 shrink-0', TOAST_ICON_STYLES[type], className)}>
      <Icon className='size-4' aria-hidden='true' />
    </span>
  )
}

function StackedToasts({ position }) {
  const { toasts } = ToastPrimitive.useToastManager()
  return (
    <ToastViewport position={position}>
      {toasts.map(toast => (
        <Toast key={toast.id} toast={toast} position={position}>
          <ToastPrimitive.Content
            // Re-mounting on each upsert replays the re-notify pulse
            key={toast.updateKey ?? 0}
            data-renotify={toast.updateKey ? '' : undefined}
            className={cn(
              'pointer-events-auto flex items-start gap-2.5 overflow-hidden px-3.5 py-3 transition-opacity duration-250',
              'data-[behind]:pointer-events-none data-[behind]:opacity-0 data-[expanded]:opacity-100',
              'data-[renotify]:animate-[toast-renotify_.35s_ease-out] motion-reduce:animate-none',
            )}
          >
            <ToastIcon type={toast.type} />
            <div className='grid min-w-0 flex-1 gap-0.5'>
              {toast.title && <ToastTitle />}
              {toast.description && <ToastDescription />}
            </div>
            {toast.actionProps && <ToastAction {...toast.actionProps} />}
            {toast.type !== 'loading' && <ToastClose />}
          </ToastPrimitive.Content>
        </Toast>
      ))}
    </ToastViewport>
  )
}

function ToastProvider({ children, position = 'bottom-left', timeout = 4000, limit = 3, portalProps, ...props }) {
  return (
    <ToastPrimitive.Provider toastManager={toastManager} timeout={timeout} limit={limit} {...props}>
      {children}
      <ToastPrimitive.Portal {...portalProps}>
        <StackedToasts position={position} />
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  )
}

function AnchoredToasts() {
  const { toasts } = ToastPrimitive.useToastManager()
  return (
    <ToastPrimitive.Viewport data-slot='anchored-toast-viewport' className='outline-none'>
      {toasts.map(toast => {
        const tooltipStyle = Boolean(toast.data?.tooltipStyle)
        return (
          <ToastPrimitive.Positioner
            key={toast.id}
            toast={toast}
            sideOffset={8}
            {...toast.positionerProps}
            className={cn('z-[60]', toast.positionerProps?.className)}
          >
            <ToastPrimitive.Root
              toast={toast}
              data-slot='anchored-toast'
              className={cn(
                'pointer-events-auto origin-(--transform-origin) transition-[opacity,scale] duration-150',
                'data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
                'data-[ending-style]:scale-95 data-[ending-style]:opacity-0',
                tooltipStyle
                  ? 'rounded-lg bg-[#172B2C] px-2.5 py-1 text-[12px] font-medium text-white shadow-md'
                  : 'flex max-w-[300px] items-start gap-2.5 rounded-xl border border-[#172B2C]/14 bg-white px-3 py-2.5 text-[#172B2C] shadow-[0_8px_24px_rgba(23,43,44,0.12)]',
                !tooltipStyle && 'data-[type=error]:border-[#D93E39]/30 data-[type=error]:bg-[#FFF8F7]',
              )}
            >
              <ToastPrimitive.Content key={toast.updateKey ?? 0} className={cn('contents', toast.updateKey && 'animate-[toast-renotify_.35s_ease-out]')}>
                {tooltipStyle ? (
                  <ToastPrimitive.Title className='text-white' />
                ) : (
                  <>
                    <ToastIcon type={toast.type} />
                    <div className='grid min-w-0 flex-1 gap-0.5'>
                      {toast.title && <ToastTitle />}
                      {toast.description && <ToastDescription />}
                    </div>
                    {toast.actionProps && <ToastAction {...toast.actionProps} />}
                  </>
                )}
              </ToastPrimitive.Content>
            </ToastPrimitive.Root>
          </ToastPrimitive.Positioner>
        )
      })}
    </ToastPrimitive.Viewport>
  )
}

function AnchoredToastProvider({ children, timeout = 2000, portalProps, ...props }) {
  return (
    <ToastPrimitive.Provider toastManager={anchoredToastManager} timeout={timeout} {...props}>
      {children}
      <ToastPrimitive.Portal {...portalProps}>
        <AnchoredToasts />
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  )
}

export {
  ToastProvider,
  AnchoredToastProvider,
  toastManager,
  anchoredToastManager,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastAction,
  ToastClose,
}
