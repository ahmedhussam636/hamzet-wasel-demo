import { useState } from 'react'
import { panelClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { labelClass } from './utils'

// Subject + question about one directory item. onSend resolves truthy when the inquiry was created.
export function InquiryForm({ item, pending, onSend, onCancel }) {
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const ready = subject.trim() && body.trim()

  return (
    <form
      className={`${panelClass} enter grid gap-3 p-5`}
      aria-label={`استفسار عن ${item.title}`}
      onSubmit={async e => {
        e.preventDefault()
        if (!ready || pending) return
        if (await onSend(subject.trim(), body.trim())) { setSubject(''); setBody('') }
      }}
    >
      <Field>
        <FieldLabel htmlFor={`sub-${item.id}`} className={labelClass}>عنوان الاستفسار</FieldLabel>
        <Input id={`sub-${item.id}`} placeholder='مثال: مواعيد التسجيل' value={subject} maxLength={200} onChange={e => setSubject(e.target.value)} required />
      </Field>
      <Field>
        <FieldLabel htmlFor={`body-${item.id}`} className={labelClass}>سؤالك</FieldLabel>
        <Textarea id={`body-${item.id}`} rows={3} placeholder='اكتب ما تريد معرفته عن هذه الخدمة' value={body} maxLength={2000} onChange={e => setBody(e.target.value)} required />
      </Field>
      <div className='flex gap-2'>
        <Button type='submit' className='h-10 px-4 text-[14px]' disabled={!ready} loading={pending}>
          {pending ? 'جارٍ الإرسال…' : 'إرسال الاستفسار'}
        </Button>
        <Button type='button' variant='ghost' className='h-10 px-4 text-[14px]' disabled={pending} onClick={onCancel}>إلغاء</Button>
      </div>
    </form>
  )
}
