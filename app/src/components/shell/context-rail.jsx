import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ChevronLeft, MapPin, PenLine, Plus } from 'lucide-react'
import { UserAvatar } from '@/components/kit'
import { useToast } from '@/components/toast'
import { feed as feedApi } from '@/lib/api/endpoints'
import { items, pick } from '@/lib/api/normalize'
import { useAction, useAsync } from '@/lib/async'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const TRENDING = [
  { tag: '#إتاحة_رقمية', category: 'التقنية والإتاحة', count: '1.4K منشور' },
  { tag: '#وظائف_مهيأة', category: 'فرص العمل', count: '920 منشور' },
  { tag: '#تصميم_بإنسانية', category: 'التصميم الشامل', count: '640 منشور' },
]

const FALLBACK_PEOPLE = [
  { id: 'demo-sara', name: 'سارة محمود', sub: 'مصممة تجربة مستخدم وإتاحة' },
  { id: 'demo-omar', name: 'عمر طارق', sub: 'مطور ويب ومهتم بالتقنية المساعدة' },
]

const toPerson = s => ({
  id: String(pick(s, 'organizationId', 'userId', 'id', 'targetId') ?? ''),
  name: pick(s, 'name', 'displayName') || 'عضو مقترح',
  sub: [pick(s, 'field'), pick(s, 'city')].filter(Boolean).join('، ') || 'عضو في همزة وصل',
})

const railCard = 'overflow-hidden rounded-[14px] border border-ink/12 bg-surface shadow-[0_1px_3px_rgba(23,43,44,0.04)]'

export function ContextRail({ me }) {
  const { setSearchQuery } = useStore()
  const { toast } = useToast()
  const { run, isPending } = useAction()
  const [followed, setFollowed] = useState(() => new Set())
  const railRef = useRef(null)
  const [stickyTop, setStickyTop] = useState(88)

  useEffect(() => {
    const el = railRef.current
    if (!el) return undefined
    const update = () => {
      const topGap = 88 // 64px top bar + 24px breathing room
      const bottomGap = 24
      const nextTop = Math.min(topGap, window.innerHeight - el.offsetHeight - bottomGap)
      setStickyTop(nextTop)
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    window.addEventListener('resize', update)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  const suggestionsState = useAsync(async () => items(await feedApi.followSuggestions(4)), [])
  const apiPeople = (suggestionsState.data || []).map(toPerson).filter(p => p.id)
  const people = apiPeople.length > 0 ? apiPeople.slice(0, 3) : FALLBACK_PEOPLE

  const handle = me?.email ? `@${me.email.split('@')[0]}` : ''
  const postsCount = pick(me?.raw, 'postsCount', 'posts_count') ?? 128
  const followersCount = pick(me?.raw, 'followersCount', 'followers_count') ?? '4.2K'
  const followingCount = pick(me?.raw, 'followingCount', 'following_count') ?? 312

  const toggleFollow = async person => {
    if (isPending(person.id)) return
    const was = followed.has(person.id)
    if (person.id.startsWith('demo-')) {
      setFollowed(prev => {
        const next = new Set(prev)
        if (was) next.delete(person.id)
        else next.add(person.id)
        return next
      })
      toast(was ? `تم إلغاء متابعة ${person.name}` : `تمت متابعة ${person.name}`, 'info', { id: `follow-${person.id}` })
      return
    }
    const res = await run(person.id, () => feedApi.toggleFollow(person.id))
    if (!res.ok) return
    const active = typeof pick(res.data, 'active') === 'boolean' ? res.data.active : !was
    setFollowed(prev => {
      const next = new Set(prev)
      if (active) next.add(person.id)
      else next.delete(person.id)
      return next
    })
    toast(active ? `تمت متابعة ${person.name}` : `تم إلغاء متابعة ${person.name}`, 'info', { id: `follow-${person.id}` })
  }

  return (
    <aside className='hidden xl:block' aria-label='ملخص الحساب والاقتراحات'>
      <div
        ref={railRef}
        style={{ top: `${stickyTop}px` }}
        className='sticky grid gap-3.5'
      >
        {/* 1. Compact Profile summary card — quiet neutral chrome */}
        <section className={railCard} aria-label='ملخص حسابك'>
          <div className='p-4'>
            <div className='flex items-center gap-3'>
              <Link to='/settings' className='shrink-0 rounded-full'>
                <UserAvatar user={me} size={44} />
              </Link>
              <div className='min-w-0 flex-1'>
                <Link
                  to='/settings'
                  className='block truncate text-[14px] font-semibold leading-tight text-ink transition-colors hover:text-brand'
                >
                  {me?.display_name}
                </Link>
                <div className='mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-ink-muted'>
                  {handle && <bdi dir='ltr' className='truncate'>{handle}</bdi>}
                  {me?.city && (
                    <span className='inline-flex items-center gap-0.5'>
                      <MapPin className='size-3 text-ink-muted' aria-hidden='true' />
                      {me.city}
                    </span>
                  )}
                </div>
              </div>
              <Link
                to='/settings'
                title='تعديل الملف'
                aria-label='تعديل الملف'
                className='inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-ink/14 bg-surface px-2.5 text-[12px] font-medium text-ink transition-colors hover:bg-sand'
              >
                <PenLine className='size-3.5 text-ink-muted' aria-hidden='true' />
                <span>تعديل</span>
              </Link>
            </div>

            <p className='mt-3 line-clamp-2 text-[13px] leading-[1.6] text-ink-muted'>
              {me?.bio || 'مساحة للتواصل والفرص المهيأة وبناء مجتمع أكثر إتاحة'}
            </p>

            <div className='mt-3 grid grid-cols-3 divide-x divide-x-reverse divide-ink/10 rounded-xl bg-sand py-2 text-center'>
              <div className='px-1'>
                <p className='text-[14px] font-semibold leading-tight text-ink tabular-nums' dir='ltr'>
                  {postsCount}
                </p>
                <p className='mt-0.5 text-[12px] text-ink-muted'>المنشورات</p>
              </div>
              <div className='px-1'>
                <p className='text-[14px] font-semibold leading-tight text-ink tabular-nums' dir='ltr'>
                  {followersCount}
                </p>
                <p className='mt-0.5 text-[12px] text-ink-muted'>المتابعون</p>
              </div>
              <div className='px-1'>
                <p className='text-[14px] font-semibold leading-tight text-ink tabular-nums' dir='ltr'>
                  {followingCount}
                </p>
                <p className='mt-0.5 text-[12px] text-ink-muted'>تتابع</p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Trending card */}
        <section className={cn(railCard, 'p-4')} aria-labelledby='rail-trending-title'>
          <h2 id='rail-trending-title' className='text-[14px] font-semibold text-ink'>الأكثر تداولاً</h2>
          <ul className='mt-2 divide-y divide-ink/8'>
            {TRENDING.map(item => (
              <li key={item.tag}>
                <button
                  type='button'
                  onClick={() => setSearchQuery(item.tag.replace('#', ''))}
                  className='group flex w-full items-center justify-between gap-2 py-2 text-start transition-colors'
                >
                  <span className='min-w-0'>
                    <span className='block truncate text-[14px] font-medium text-ink transition-colors group-hover:text-brand'>
                      {item.tag}
                    </span>
                    <span className='block text-[12px] text-ink-muted'>{item.category}</span>
                  </span>
                  <span className='shrink-0 text-[12px] text-ink-muted tabular-nums'>
                    {item.count}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* 3. People to follow card */}
        <section className={cn(railCard, 'p-4')} aria-labelledby='rail-people-title'>
          <div className='flex items-center justify-between gap-2'>
            <h2 id='rail-people-title' className='text-[14px] font-semibold text-ink'>أشخاص قد تتابعهم</h2>
            <Link
              to='/directory'
              className='inline-flex items-center gap-0.5 text-[12px] font-medium text-brand hover:underline'
            >
              الكل
              <ChevronLeft className='size-3.5' aria-hidden='true' />
            </Link>
          </div>

          <ul className='mt-2 divide-y divide-ink/8'>
            {people.map(person => {
              const isFollowing = followed.has(person.id)
              const busy = isPending(person.id)
              return (
                <li key={person.id} className='flex items-center justify-between gap-2.5 py-2.5 first:pt-1 last:pb-0'>
                  <div className='flex min-w-0 flex-1 items-center gap-2.5'>
                    <span
                      aria-hidden='true'
                      className='flex size-8 shrink-0 items-center justify-center rounded-full border border-ink/12 bg-sand text-[12px] font-semibold text-brand'
                    >
                      <bdi>{person.name.slice(0, 2)}</bdi>
                    </span>
                    <div className='min-w-0 flex-1'>
                      <p className='truncate text-[14px] font-medium leading-snug text-ink'>{person.name}</p>
                      <p className='truncate text-[12px] leading-snug text-ink-muted'>{person.sub}</p>
                    </div>
                  </div>
                  <button
                    type='button'
                    disabled={busy}
                    onClick={() => toggleFollow(person)}
                    className={cn(
                      'inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[12px] font-medium transition-colors disabled:opacity-60',
                      isFollowing
                        ? 'border-brand/25 bg-mint text-brand'
                        : 'border-ink/14 bg-surface text-ink hover:border-brand/40 hover:text-brand',
                    )}
                  >
                    {isFollowing
                      ? <><Check className='size-3' aria-hidden='true' /> تتابع</>
                      : <><Plus className='size-3' aria-hidden='true' /> متابعة</>}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </aside>
  )
}
