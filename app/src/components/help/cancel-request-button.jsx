import { useState } from 'react'
import { PopUp } from '@/components/kit'
import { Button } from '@/components/ui/button'

// Asks before cancelling an open or accepted request
export function CancelRequestButton({ pending, onConfirm }) {
  const [open, setOpen] = useState(false)
  const close = () => { if (!pending) setOpen(false) }
  return (
    <>
      <Button type='button' variant='ghost' size='sm' className='text-[#D93E39] hover:bg-[#D93E39]/8' disabled={pending} onClick={() => setOpen(true)}>
        إلغاء الطلب
      </Button>
      <PopUp
        open={open}
        onClose={close}
        title='إلغاء طلب المساعدة'
        description='سيُغلق الطلب ولن يتمكن المتطوعون من إرسال عروض عليه'
        actions={
          <>
            <Button
              variant='destructive'
              size='lg'
              disabled={pending}
              onClick={async () => { if (await onConfirm()) setOpen(false) }}
            >
              {pending ? 'جارٍ الإلغاء…' : 'إلغاء الطلب'}
            </Button>
            <Button variant='outline' size='lg' disabled={pending} onClick={close}>تراجع</Button>
          </>
        }
      />
    </>
  )
}
