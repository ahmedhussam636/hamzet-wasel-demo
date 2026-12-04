import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { shops as shopsApi } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { Checkbox, cardClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/components/ui/input-group'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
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
    if (error) return toast(error, 'error', { id: 'product-form' })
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
        <Field className='w-full'>
          <FieldLabel htmlFor='prod-name'>اسم المنتج</FieldLabel>
          <Input id='prod-name' value={form.name} onChange={set('name')} maxLength={200} required placeholder='مثال: كرسي متحرك خفيف الوزن' />
        </Field>
        <Field className='w-full'>
          <FieldLabel htmlFor='prod-price'>السعر</FieldLabel>
          <InputGroup>
            <InputGroupInput id='prod-price' type='number' inputMode='decimal' min='0' max={MAX_PRICE} step='0.01' dir='ltr' value={form.price} onChange={set('price')} placeholder='0' className='text-end tabular-nums' />
            <InputGroupAddon align='inline-end'><InputGroupText>ج.م</InputGroupText></InputGroupAddon>
          </InputGroup>
        </Field>
      </div>
      <Field className='w-full'>
        <FieldLabel htmlFor='prod-desc'>الوصف</FieldLabel>
        <Textarea id='prod-desc' rows={3} value={form.description} onChange={set('description')} maxLength={2000} placeholder='مواصفات المنتج وطريقة الاستلام أو التوصيل' />
      </Field>
      <Checkbox
        id='prod-available'
        checked={form.available}
        onChange={checked => setForm(f => ({ ...f, available: checked }))}
        label='متوفر حالياً'
      />
      <div className='flex flex-wrap gap-2'>
        <Button type='submit' size='lg' loading={saving}>
          {!saving && <Plus className='size-4' aria-hidden='true' />}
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
