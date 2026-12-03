import { useState } from 'react'
import { Building2, Package } from 'lucide-react'
import { useAsync } from '@/lib/async'
import { organization as orgApi, shops as shopsApi } from '@/lib/api/endpoints'
import { items } from '@/lib/api/normalize'
import { AsyncState } from '@/components/async-state'
import { PageHeader } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { productView } from '@/components/shops/utils'
import { DeleteProductDialog } from '@/components/shop-dashboard/delete-product-dialog'
import { ProductForm } from '@/components/shop-dashboard/product-form'
import { ProductRow } from '@/components/shop-dashboard/product-row'
import { ShopProfileForm } from '@/components/shop-dashboard/shop-profile-form'

const TABS = [
  { id: 'products', label: 'المنتجات', icon: Package },
  { id: 'org', label: 'ملف المتجر والتوثيق', icon: Building2 },
]

export default function ShopDashboard() {
  const [tab, setTab] = useState('products')
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  // GET /shops/mine/products
  const products = useAsync(async () => items(await shopsApi.myProducts()).map(productView), [])

  // GET /me/organization (required) + GET /me/organization/review-status (optional)
  const org = useAsync(async () => {
    const [profile, review] = await Promise.all([orgApi.get(), orgApi.reviewStatus().catch(() => null)])
    return { profile, review }
  }, [], { enabled: tab === 'org' })

  const saved = (dto, isEdit) => {
    const view = productView(dto || {})
    if (!view.id) return products.reload()
    products.setData(list => (isEdit ? (list || []).map(p => (p.id === view.id ? view : p)) : [view, ...(list || [])]))
    setEditing(null)
  }

  const deleted = id => {
    products.setData(list => (list || []).filter(p => p.id !== id))
    if (editing?.id === id) setEditing(null)
    setDeleteTarget(null)
  }

  return (
    <div className='grid gap-6'>
      <PageHeader title='لوحة المتجر' description='أضف منتجاتك وحدّث توفرها وأدر ملف متجرك' />

      <div className='flex flex-wrap gap-2' role='tablist' aria-label='أقسام لوحة المتجر'>
        {TABS.map(({ id, label, icon: Icon }) => (
          <Button key={id} type='button' role='tab' aria-selected={tab === id} variant={tab === id ? 'default' : 'outline'} onClick={() => setTab(id)}>
            <Icon className='size-4' aria-hidden='true' />
            {label}
          </Button>
        ))}
      </div>

      {tab === 'products' ? (
        <div className='grid gap-6' role='tabpanel' aria-label='المنتجات'>
          <ProductForm key={editing?.id || 'new'} editing={editing} onSaved={saved} onCancel={() => setEditing(null)} />
          <AsyncState
            state={products}
            empty='لم تُضف أي منتجات بعد. استخدم النموذج أعلاه لإضافة أول منتج.'
            isEmpty={d => !d?.length}
            loadingLabel='جارٍ تحميل منتجاتك'
          >
            {list => (
              <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                {list.map((p, i) => <ProductRow key={p.id || i} product={p} onEdit={setEditing} onDelete={setDeleteTarget} />)}
              </ul>
            )}
          </AsyncState>
        </div>
      ) : (
        <div role='tabpanel' aria-label='ملف المتجر والتوثيق'>
          <AsyncState state={org} loadingLabel='جارٍ تحميل ملف المتجر' isEmpty={d => !d?.profile} empty='لا يوجد ملف متجر مرتبط بحسابك'>
            {data => <ShopProfileForm org={data.profile} review={data.review} onChanged={org.reload} />}
          </AsyncState>
        </div>
      )}

      <DeleteProductDialog product={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={deleted} />
    </div>
  )
}
