import { PopUp } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { actionBtn } from './utils'

// Confirmation before suspending the reported account. target = { report, text } or null.
export function SuspendDialog({ target, pending, onConfirm, onClose }) {
  const name = target?.report?.reportedUserName || 'هذا المستخدم'
  const close = () => { if (!pending) onClose() }
  return (
    <PopUp
      open={!!target}
      onClose={close}
      title={target ? `تعليق حساب ${name}؟` : ''}
      description={target ? `سيُمنع «${name}» من تسجيل الدخول فورا، ويُغلق البلاغ ويُسجل القرار في سجل الإجراءات` : ''}
      actions={
        <>
          <Button variant='destructive' className={actionBtn} loading={pending} onClick={onConfirm}>
            تعليق الحساب ومنع الدخول
          </Button>
          <Button variant='outline' className={actionBtn} disabled={pending} onClick={close}>إلغاء</Button>
        </>
      }
    />
  )
}
