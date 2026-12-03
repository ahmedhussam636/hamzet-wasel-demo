import { useState } from 'react'
import { cardClass, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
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
        <div className='grid gap-2'>
          <label htmlFor='it-type' className={labelClass}>النوع</label>
          <select id='it-type' value={form.item_type} onChange={set('item_type')} className={cn(fieldClass, 'min-h-10')}>
            {Object.entries(DIRECTORY_ITEM_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className='grid gap-2'>
          <label htmlFor='it-title' className={labelClass}>العنوان</label>
          <input id='it-title' placeholder='مثال: دورة مهارات الحاسب' value={form.title} maxLength={200} onChange={set('title')} className={cn(fieldClass, 'min-h-10')} required />
        </div>
        {dated && (
          <div className='grid gap-2'>
            <label htmlFor='it-start' className={labelClass}>تاريخ البدء <span className='font-normal text-[#595959]'>(اختياري)</span></label>
            <input id='it-start' type='date' dir='ltr' value={form.starts_on} onChange={set('starts_on')} className={cn(fieldClass, 'min-h-10')} />
          </div>
        )}
      </div>
      <div className='grid gap-2'>
        <label htmlFor='it-desc' className={labelClass}>الوصف</label>
        <textarea id='it-desc' rows={3} placeholder='لمن هذه الخدمة، ومتى وأين تُقدم' value={form.description} maxLength={4000} onChange={set('description')} className={fieldClass} required />
      </div>
      <div className='flex gap-2'>
        <Button type='submit' className='h-10 px-4 text-[15px]' disabled={!ready || pending} aria-busy={pending || undefined}>
          {pending ? 'جارٍ النشر…' : 'نشر في الدليل'}
        </Button>
        <Button type='button' variant='ghost' className='h-10 px-4 text-[15px]' disabled={pending} onClick={onCancel}>إلغاء</Button>
      </div>
    </form>
  )
}
