import { Trash2 } from 'lucide-react'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'

export function ContactRow({ contact, deleting, onDelete }) {
  return (
    <li className='flex items-center justify-between gap-3 rounded-xl border border-ink/12 bg-surface px-4 py-3'>
      <div className='min-w-0'>
        <p className='font-medium text-ink'>{contact.name}</p>
        <p dir='ltr' className='text-end text-[13px] text-ink-muted'>{contact.destination}</p>
      </div>
      <ConfirmDialog
        trigger={
          <Button
            type='button'
            size='icon'
            variant='ghost'
            aria-label={`حذف جهة الاتصال ${contact.name}`}
            className='text-danger'
            disabled={deleting}
          >
            <Trash2 className='size-4' aria-hidden='true' />
          </Button>
        }
        title='حذف جهة الاتصال؟'
        description={`لن يصل نداء الاستغاثة إلى «${contact.name}» بعد الحذف.`}
        confirmLabel='حذف'
        pendingLabel='جارٍ الحذف…'
        onConfirm={() => onDelete(contact)}
      />
    </li>
  )
}
