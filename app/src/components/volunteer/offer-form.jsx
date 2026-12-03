import { useState } from 'react'
import { Clock } from 'lucide-react'
import { fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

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
  const errId = `${fieldId}-err`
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
      <label htmlFor={fieldId} className='text-[14px] font-semibold text-[#172B2C]'>رسالة قصيرة لصاحب الطلب</label>
      <textarea
        id={fieldId}
        rows={3}
        required
        maxLength={MAX_MESSAGE}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? errId : undefined}
        placeholder='مثال: متاح يوم الأحد الساعة 4 عصراً، ويمكنني المساعدة عن بعد'
        value={msg}
        onChange={e => { setMsg(e.target.value); setError('') }}
        className={cn(fieldClass, 'leading-[1.7]')}
      />
      {error && <p id={errId} className='text-[13px] text-[#D93E39]'>{error}</p>}
      <div className='flex flex-wrap gap-2'>
        <Button type='submit' size='lg' loading={pending}>إرسال العرض</Button>
        <Button type='button' size='lg' variant='ghost' disabled={pending} onClick={() => setOpen(false)}>إلغاء</Button>
      </div>
    </form>
  )
}
