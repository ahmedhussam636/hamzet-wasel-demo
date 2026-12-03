import { shops as shopsApi } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { PopUp } from '@/components/kit'
import { Button } from '@/components/ui/button'

// DELETE /shops/products/{id}; onDeleted(id) after success
export function DeleteProductDialog({ product, onClose, onDeleted }) {
  const { run, isPending } = useAction()
  const busy = isPending('delete')

  const confirm = async () => {
    if (!product || busy) return
    const res = await run('delete', () => shopsApi.deleteProduct(product.id), { success: 'تم حذف المنتج' })
    if (res.ok) onDeleted(product.id)
  }

  return (
    <PopUp
      open={!!product}
      onClose={() => { if (!busy) onClose() }}
      title='حذف المنتج؟'
      description={`سيتم حذف «${product?.name || ''}» نهائياً من قائمة منتجاتك.`}
      actions={
        <>
          <Button variant='destructive' disabled={busy} onClick={confirm}>{busy ? 'جارٍ الحذف…' : 'تأكيد الحذف'}</Button>
          <Button variant='outline' disabled={busy} onClick={onClose}>إلغاء</Button>
        </>
      }
    />
  )
}
