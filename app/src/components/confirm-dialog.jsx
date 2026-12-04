import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

// coss Alert Dialog confirmation for actions that cannot be undone.
// trigger: the element that opens it (rendered through AlertDialogTrigger, keeps its own props).
// onConfirm may be async; the confirm button shows the Spinner while it runs, the dialog
// cannot be dismissed meanwhile, and it closes afterwards unless onConfirm returns false.
export function ConfirmDialog({
  trigger,
  title,
  description,
  children,
  confirmLabel = 'تأكيد',
  pendingLabel,
  cancelLabel = 'إلغاء',
  destructive = true,
  onConfirm,
  open: openProp,
  onOpenChange,
}) {
  const [localOpen, setLocalOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const open = openProp ?? localOpen
  const setOpen = next => {
    if (pending) return
    if (openProp === undefined) setLocalOpen(next)
    onOpenChange?.(next)
  }

  const confirm = async () => {
    setPending(true)
    let result
    try {
      result = await onConfirm?.()
    } finally {
      setPending(false)
    }
    if (result !== false) {
      if (openProp === undefined) setLocalOpen(false)
      onOpenChange?.(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      {trigger && <AlertDialogTrigger render={trigger} />}
      <AlertDialogPopup>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter>
          <AlertDialogClose disabled={pending} render={<Button variant='outline' />}>{cancelLabel}</AlertDialogClose>
          <Button variant={destructive ? 'destructive' : 'default'} loading={pending} onClick={confirm}>
            {pending && pendingLabel ? pendingLabel : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  )
}
