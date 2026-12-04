import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'
import { cn } from '@/lib/utils'

const AlertDialog = AlertDialogPrimitive.Root
const AlertDialogPortal = AlertDialogPrimitive.Portal

function AlertDialogTrigger({ className, ...props }) {
  return (
    <AlertDialogPrimitive.Trigger
      data-slot='alert-dialog-trigger'
      className={className}
      {...props}
    />
  )
}

function AlertDialogBackdrop({ className, ...props }) {
  return (
    <AlertDialogPrimitive.Backdrop
      data-slot='alert-dialog-backdrop'
      className={cn(
        'fixed inset-0 z-50 bg-[#172B2C]/45 backdrop-blur-[2px] transition-opacity duration-200',
        'data-[starting-style]:opacity-0 data-[ending-style]:opacity-0',
        className,
      )}
      {...props}
    />
  )
}

function AlertDialogViewport({ className, ...props }) {
  return (
    <AlertDialogPrimitive.Viewport
      data-slot='alert-dialog-viewport'
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center p-4',
        className,
      )}
      {...props}
    />
  )
}

function AlertDialogPopup({ className, children, ...props }) {
  return (
    <AlertDialogPortal>
      <AlertDialogBackdrop />
      <AlertDialogViewport>
        <AlertDialogPrimitive.Popup
          data-slot='alert-dialog-popup'
          className={cn(
            'relative grid w-full max-w-[440px] gap-4 overflow-hidden rounded-2xl border border-[#172B2C]/14 bg-white p-6 text-start text-[#172B2C] shadow-[0_20px_50px_rgba(23,43,44,0.2)] transition-[opacity,transform] duration-200 outline-none',
            'data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
            'data-[ending-style]:scale-95 data-[ending-style]:opacity-0',
            className,
          )}
          {...props}
        >
          {children}
        </AlertDialogPrimitive.Popup>
      </AlertDialogViewport>
    </AlertDialogPortal>
  )
}

function AlertDialogHeader({ className, ...props }) {
  return (
    <div
      data-slot='alert-dialog-header'
      className={cn('grid gap-1.5 text-start', className)}
      {...props}
    />
  )
}

function AlertDialogFooter({ className, variant = 'default', ...props }) {
  return (
    <div
      data-slot='alert-dialog-footer'
      data-variant={variant}
      className={cn(
        'flex flex-wrap items-center justify-end gap-2',
        variant === 'default' && '-mx-6 -mb-6 mt-2 border-t border-[#172B2C]/10 bg-[#FAF6F2]/70 px-6 py-3.5',
        variant === 'bare' && 'pt-2',
        className,
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({ className, ...props }) {
  return (
    <AlertDialogPrimitive.Title
      data-slot='alert-dialog-title'
      className={cn('text-[18px] font-semibold leading-[1.35] text-[#172B2C]', className)}
      {...props}
    />
  )
}

function AlertDialogDescription({ className, ...props }) {
  return (
    <AlertDialogPrimitive.Description
      data-slot='alert-dialog-description'
      className={cn('text-[14px] leading-[1.65] text-[#595959]', className)}
      {...props}
    />
  )
}

function AlertDialogClose({ className, ...props }) {
  return (
    <AlertDialogPrimitive.Close
      data-slot='alert-dialog-close'
      className={className}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogPortal,
  AlertDialogBackdrop,
  AlertDialogBackdrop as AlertDialogOverlay,
  AlertDialogViewport,
  AlertDialogPopup,
  AlertDialogPopup as AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogClose,
}
