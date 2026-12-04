import { useState } from 'react'
import { cardClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Field, FieldLabel, FieldOptional } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { DIRECTORY_ITEM_TYPES } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { dayToIso, labelClass } from './utils'

const EMPTY = { item_type: 'service', title: '', description: '', starts_on: '' }

// POST /association/items body: { item_type, title, description, starts_at? }
export function NewItemForm({ pending, onCreate, onCancel }) {
  const [form, setForm] = useState(EMPTY)
  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }))
  const dated = form.item_type !== 'service'
  const ready = form.title.trim() && form.description.trim()

  const submit = async e => {
    e.preventDefault()
    if (!ready || pending) return
    const ok = await onCreate({
      item_type: form.item_type,
      title: form.title.trim(),
      description: form.description.trim(),
      starts_at: dated ? dayToIso(form.starts_on) : undefined,
    })
    if (ok) setForm(EMPTY)
  }

  return (
    <form className={`${cardClass} enter grid gap-5 p-6`} aria-labelledby='new-item-title' onSubmit={submit}>
      <div>
        <h2 id='new-item-title' className='text-[20px] font-semibold text-[#172B2C]'>إضافة إلى الدليل</h2>
        <p className='mt-1 text-[14px] text-[#595959]'>تظهر الإضافة للباحثين عن الخدمات فور نشرها</p>
      </div>
      <div className={cn('grid gap-4', dated ? 'sm:grid-cols-[200px_1fr_180px]' : 'sm:grid-cols-[200px_1fr]')}>
        <Field>
          <FieldLabel htmlFor='it-type' className={labelClass}>النوع</FieldLabel>
          <NativeSelect id='it-type' value={form.item_type} onChange={set('item_type')}>
            {Object.entries(DIRECTORY_ITEM_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </NativeSelect>
        </Field>
        <Field className='w-full'>
          <FieldLabel htmlFor='it-title' className={labelClass}>العنوان</FieldLabel>
          <Input id='it-title' placeholder='مثال: دورة مهارات الحاسب' value={form.title} maxLength={200} onChange={set('title')} required />
        </Field>
        {dated && (
          <Field className='w-full'>
            <FieldLabel htmlFor='it-start' className={labelClass}>تاريخ البدء <FieldOptional>(اختياري)</FieldOptional></FieldLabel>
            <DatePicker
              id='it-start'
              value={form.starts_on}
              onChange={val => setForm(f => ({ ...f, starts_on: val }))}
              placeholder='اختر التاريخ'
            />
          </Field>
        )}
      </div>
      <Field>
        <FieldLabel htmlFor='it-desc' className={labelClass}>الوصف</FieldLabel>
        <Textarea id='it-desc' rows={3} placeholder='لمن هذه الخدمة، ومتى وأين تُقدم' value={form.description} maxLength={4000} onChange={set('description')} required />
      </Field>
      <div className='flex gap-2'>
        <Button type='submit' className='h-10 px-4 text-[15px]' disabled={!ready} loading={pending}>
          {pending ? 'جارٍ النشر…' : 'نشر في الدليل'}
        </Button>
        <Button type='button' variant='ghost' className='h-10 px-4 text-[15px]' disabled={pending} onClick={onCancel}>إلغاء</Button>
      </div>
    </form>
  )
}
