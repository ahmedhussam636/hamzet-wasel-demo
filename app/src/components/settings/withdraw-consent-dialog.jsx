import { PopUp } from '@/components/kit'
import { Button } from '@/components/ui/button'

export function WithdrawConsentDialog({ open, busy, onConfirm, onClose }) {
  return (
    <PopUp
      open={open}
      onClose={onClose}
      title='سحب الموافقة وحذف بيانات الاحتياج؟'
      description='نحذف نوع الاحتياج المسجل في حسابك فوراً. يبقى بإمكانك ضبط طريقة العرض على هذا الجهاز من زر «الإتاحة».'
      actions={
        <>
          <Button variant='destructive' size='lg' loading={busy} onClick={onConfirm}>سحب الموافقة وحذف البيانات</Button>
          <Button variant='outline' size='lg' disabled={busy} onClick={onClose}>إلغاء</Button>
        </>
      }
    />
  )
}
