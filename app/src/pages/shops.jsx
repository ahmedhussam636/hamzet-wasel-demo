import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useAction, useAsync } from '@/lib/async'
import { chat as chatApi, shops as shopsApi, social as socialApi } from '@/lib/api/endpoints'
import { items, pick, total } from '@/lib/api/normalize'
import { AsyncState } from '@/components/async-state'
import { PageHeader, Pagination } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { ShopCard } from '@/components/shops/shop-card'
import { ShopDetail } from '@/components/shops/shop-detail'
import { ShopFilters } from '@/components/shops/shop-filters'
import { useDebouncedValue, useGovernorateNames } from '@/components/shops/hooks'
import { SHOPS_PAGE_SIZE, shopView } from '@/components/shops/utils'
import { isUuid } from '@/components/messages/utils'

export default function Shops() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { run, isPending } = useAction()
  const governorates = useGovernorateNames()
  const [q, setQ] = useState('')
  const [governorate, setGovernorate] = useState('')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState(null)
  // GET /shops/{id} does not say whether the caller follows the shop: tracked for this visit only
  const [followedIds, setFollowedIds] = useState(() => new Set())
  const query = useDebouncedValue(q.trim())

  const list = useAsync(async () => {
    const res = await shopsApi.list({ q: query || undefined, governorate: governorate || undefined, page, pageSize: SHOPS_PAGE_SIZE })
    return { shops: items(res).map(shopView), totalPages: Math.max(1, Math.ceil(total(res) / SHOPS_PAGE_SIZE)) }
  }, [query, governorate, page], { enabled: !selectedId })

  const detail = useAsync(
    async () => shopView(await shopsApi.get(selectedId)),
    [selectedId],
    { enabled: !!selectedId },
  )

  const setFollowed = (id, on) => setFollowedIds(prev => {
    const next = new Set(prev)
    if (on) next.add(id)
    else next.delete(id)
    return next
  })

  // Optimistic follow / unfollow of the shop organisation
  const toggleFollow = async id => {
    const key = `follow-${id}`
    if (!id || isPending(key)) return
    const was = followedIds.has(id)
    setFollowed(id, !was)
    const res = await run(
      key,
      () => (was ? socialApi.unfollowOrganization(id) : socialApi.followOrganization(id)),
      { success: was ? 'تم إلغاء متابعة المتجر' : 'تمت متابعة المتجر' },
    )
    if (!res.ok) setFollowed(id, was)
  }

  const contactShop = async ownerUserId => {
    if (!isUuid(ownerUserId)) return toast('لا يتوفر معرّف للتواصل مع صاحب المتجر', 'info', { id: 'shop-contact' })
    if (isPending('chat')) return
    const res = await run('chat', () => chatApi.open(ownerUserId))
    if (!res.ok) return
    const convId = pick(res.data, 'conversationId', 'id')
    navigate(convId ? `/messages/${encodeURIComponent(convId)}` : '/messages')
  }

  if (selectedId) {
    return (
      <div className='grid gap-6'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <PageHeader title='تفاصيل المتجر' description='المنتجات المتوفرة ومعلومات التواصل' />
          <Button type='button' variant='outline' onClick={() => setSelectedId(null)}>
            <ArrowRight className='size-4' aria-hidden='true' />
            العودة لكل المتاجر
          </Button>
        </div>
        <AsyncState state={detail} loadingLabel='جارٍ تحميل تفاصيل المتجر'>
          {shop => (
            <ShopDetail
              shop={shop}
              followed={followedIds.has(selectedId)}
              followBusy={isPending(`follow-${selectedId}`)}
              onToggleFollow={() => toggleFollow(selectedId)}
              chatBusy={isPending('chat')}
              onContact={contactShop}
            />
          )}
        </AsyncState>
      </div>
    )
  }

  return (
    <div className='grid gap-6'>
      <PageHeader title='المتاجر' description='تصفح المتاجر المشاركة والمنتجات المساعدة حسب المحافظة' />

      <ShopFilters
        q={q}
        governorate={governorate}
        governorates={governorates}
        onQ={v => { setQ(v); setPage(1) }}
        onGovernorate={v => { setGovernorate(v); setPage(1) }}
      />

      <AsyncState state={list} empty='لا توجد متاجر مطابقة لبحثك حالياً' isEmpty={d => !d?.shops.length} loadingLabel='جارٍ تحميل المتاجر'>
        {data => (
          <div className='grid gap-6'>
            <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
              {data.shops.map((shop, i) => <ShopCard key={shop.id || i} shop={shop} onOpen={setSelectedId} />)}
            </ul>
            <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />
          </div>
        )}
      </AsyncState>
    </div>
  )
}
