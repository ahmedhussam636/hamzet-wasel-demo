import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { shops as shopsApi } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { cardClass, fieldClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { EMPTY_PRODUCT, MAX_PRICE, productToForm, validateProduct } from './utils'

// Add (POST /shops/products) or edit (PUT /shops/products/{id}) a product.
// Remount with a new key to switch the product being edited. onSaved(dto, isEdit).
export function ProductForm({ editing, onSaved, onCancel }) {
  const { toast } = useToast()
  const { run, isPending } = useAction()
  const [form, setForm] = useState(() => (editing ? productToForm(editing) : EMPTY_PRODUCT))
  const saving = isPending('save')
  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }))

  // Bring the form into view when an edit starts from a product further down the page
  useEffect(() => {
    if (editing) document.getElementById('prod-name')?.focus()
  }, [editing])

  const submit = async e => {
    e.preventDefault()
    if (saving) return
    const { payload, error } = validateProduct(form)
    if (error) return toast(error, 'error')
    const res = await run(
      'save',
      () => (editing ? shopsApi.updateProduct(editing.id, payload) : shopsApi.addProduct(payload)),
      { success: editing ? 'تم تحديث المنتج' : 'تمت إضافة المنتج' },
    )
    if (!res.ok) return
    if (!editing) setForm(EMPTY_PRODUCT)
    onSaved(res.data, !!editing)
  }

  return (
    <form onSubmit={submit} className={cn(cardClass, 'grid gap-4 p-5 sm:p-6')} aria-busy={saving}>
      <h2 className='text-[18px] font-semibold text-[#172B2C]'>
        {editing ? 'تعديل المنتج' : 'إضافة منتج جديد'}
      </h2>
      <div className='grid gap-4 sm:grid-cols-2'>
        <div className='grid gap-1.5'>
          <label htmlFor='prod-name' className='text-[14px] font-medium text-[#172B2C]'>اسم المنتج</label>
          <input id='prod-name' value={form.name} onChange={set('name')} maxLength={200} required placeholder='مثال: كرسي متحرك خفيف الوزن' className={fieldClass} />
        </div>
        <div className='grid gap-1.5'>
          <label htmlFor='prod-price' className='text-[14px] font-medium text-[#172B2C]'>السعر (ج.م)</label>
          <input id='prod-price' type='number' inputMode='decimal' min='0' max={MAX_PRICE} step='0.01' dir='ltr' value={form.price} onChange={set('price')} placeholder='0' className={cn(fieldClass, 'text-end')} />
        </div>
      </div>
      <div className='grid gap-1.5'>
        <label htmlFor='prod-desc' className='text-[14px] font-medium text-[#172B2C]'>الوصف</label>
        <textarea id='prod-desc' rows={3} value={form.description} onChange={set('description')} maxLength={2000} placeholder='مواصفات المنتج وطريقة الاستلام أو التوصيل' className={fieldClass} />
      </div>
      <label className='flex w-fit cursor-pointer items-center gap-2 text-[14px] text-[#172B2C]'>
        <input type='checkbox' checked={form.available} onChange={e => setForm(f => ({ ...f, available: e.target.checked }))} className='size-4 accent-[#174B4E]' />
        متوفر حالياً
      </label>
      <div className='flex flex-wrap gap-2'>
        <Button type='submit' size='lg' disabled={saving}>
          <Plus className='size-4' aria-hidden='true' />
          {saving ? 'جارٍ الحفظ…' : editing ? 'حفظ التعديل' : 'إضافة المنتج'}
        </Button>
        {editing && (
          <Button type='button' size='lg' variant='outline' disabled={saving} onClick={onCancel}>
            إلغاء التعديل
          </Button>
        )}
      </div>
    </form>
  )
}
