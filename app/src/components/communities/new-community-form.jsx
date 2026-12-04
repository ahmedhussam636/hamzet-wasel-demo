import { useState } from 'react'
import { social as socialApi } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { ROLE_LABELS } from '@/lib/api/normalize'
import { cardClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

const EMPTY = { name: '', description: '', rules: '', audienceRole: '' }
const AUDIENCES = Object.entries(ROLE_LABELS).filter(([k]) => k !== 'admin')

// POST /social/communities (admins only)
export function NewCommunityForm({ onCreated, onCancel }) {
  const { toast } = useToast()
  const { run, isPending } = useAction()
  const [form, setForm] = useState(EMPTY)
  const busy = isPending('create')
  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    if (busy) return
    if (!form.name.trim()) return toast('أدخل اسم المجتمع', 'error', { id: 'community-form' })
    const res = await run('create', () => socialApi.createCommunity({
      name: form.name.trim(),
      description: form.description.trim() || null,
      rules: form.rules.trim() || null,
      audienceRole: form.audienceRole || null,
    }), { success: 'تم إنشاء المجتمع بنجاح' })
    if (res.ok) {
      setForm(EMPTY)
      onCreated(res.data)
    }
  }

  return (
    <form onSubmit={submit} className={cn(cardClass, 'grid gap-4 p-5')}>
      <h2 className='text-[18px] font-semibold text-[#172B2C]'>إنشاء مجتمع جديد</h2>
      <div className='grid gap-4 sm:grid-cols-2'>
        <Input value={form.name} onChange={set('name')} maxLength={120} placeholder='اسم المجتمع' aria-label='اسم المجتمع' required />
        <NativeSelect value={form.audienceRole} onChange={set('audienceRole')} aria-label='الفئة المستهدفة'>
          <option value=''>الفئة المستهدفة (اختياري)</option>
          {AUDIENCES.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </NativeSelect>
      </div>
      <Textarea rows={2} value={form.description} onChange={set('description')} placeholder='وصف المجتمع' aria-label='وصف المجتمع' />
      <Textarea rows={2} value={form.rules} onChange={set('rules')} placeholder='قواعد المشاركة (اختياري)' aria-label='قواعد المشاركة' />
      <div className='flex gap-2'>
        <Button type='submit' loading={busy}>{busy ? 'جارٍ الإنشاء…' : 'إنشاء'}</Button>
        <Button type='button' variant='outline' onClick={onCancel}>إلغاء</Button>
      </div>
    </form>
  )
}
