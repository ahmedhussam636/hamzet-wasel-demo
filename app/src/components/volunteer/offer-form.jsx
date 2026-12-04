import { useState } from 'react'
import { Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'

const MAX_MESSAGE = 1000

// "Send an offer" button that opens a short message form
export function OfferForm({ requestId, offered, pending, onSubmit }) {
  const [open, setOpen] = useState(false)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  if (offered) {
    return <p className='mt-5 flex items-center gap-2 text-[14px] text-[#595959]'><Clock className='size-4 shrink-0' strokeWidth={1.75} aria-hidden='true' />أرسلت عرضك، وتنتظر اختيار صاحب الطلب</p>
  }
  if (!open) return <div className='mt-5'><Button size='lg' onClick={() => setOpen(true)}>تقديم عرض</Button></div>

  const fieldId = `m-${requestId}`
  return (
    <form
      className='enter mt-5 grid gap-3 rounded-xl border border-[#172B2C]/12 p-4'
      noValidate
      onSubmit={async e => {
        e.preventDefault()
        if (pending) return
        const text = msg.trim()
        if (!text) return setError('اكتب رسالة قصيرة لصاحب الطلب')
        setError('')
        const ok = await onSubmit(text)
        if (ok) { setMsg(''); setOpen(false) }
      }}
    >
      <Field invalid={!!error}>
        <FieldLabel htmlFor={fieldId} className='font-semibold'>رسالة قصيرة لصاحب الطلب</FieldLabel>
        <Textarea
          id={fieldId}
          rows={3}
          required
          maxLength={MAX_MESSAGE}
          placeholder='مثال: متاح يوم الأحد الساعة 4 عصراً، ويمكنني المساعدة عن بعد'
          value={msg}
          onChange={e => { setMsg(e.target.value); setError('') }}
        />
        <FieldError match={!!error}>{error}</FieldError>
      </Field>
      <div className='flex flex-wrap gap-2'>
        <Button type='submit' size='lg' loading={pending}>إرسال العرض</Button>
        <Button type='button' size='lg' variant='ghost' disabled={pending} onClick={() => setOpen(false)}>إلغاء</Button>
      </div>
    </form>
  )
}
