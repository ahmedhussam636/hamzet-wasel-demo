import { NavLink, useNavigate } from 'react-router-dom'
import { Bell, Plus, Search, X } from 'lucide-react'
import Logo from '@/components/shadcn-studio/logo'
import { UserAvatar } from '@/components/kit'
import { pick } from '@/lib/api/normalize'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const PRIMARY_PATHS = new Set(['/jobs', '/volunteer', '/company', '/association', '/shop', '/admin', '/applications', '/communities', '/messages'])

function NavItem({ to, label, icon: Icon, badge, accent }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => cn(
        'group relative flex min-h-10 items-center justify-between gap-3 rounded-xl px-3.5 text-[14px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30',
        isActive
          ? 'bg-[#E3EFEF] font-semibold text-[#174B4E] before:absolute before:inset-y-2 before:start-0 before:w-[3px] before:rounded-full before:bg-[#174B4E]'
          : accent === 'sos'
            ? 'text-[#B43816] hover:bg-[#FDEDE7]/70'
            : 'text-[#172B2C]/85 hover:bg-[#FAF6F2] hover:text-[#172B2C]',
      )}
    >
      {({ isActive }) => (
        <>
          <span className='flex min-w-0 items-center gap-3'>
            <Icon
              className={cn(
                'size-[18px] shrink-0 transition-colors',
                isActive ? 'text-[#174B4E]' : accent === 'sos' ? 'text-[#C8401A]' : 'text-[#595959] group-hover:text-[#172B2C]',
              )}
              strokeWidth={1.75}
              aria-hidden='true'
            />
            <span className='truncate'>{label}</span>
          </span>
          {badge > 0 && (
            <span className='flex min-w-5 items-center justify-center rounded-full bg-[#E14A22] px-1.5 text-[12px] font-medium leading-5 text-white tabular-nums'>
              {badge > 99 ? '99+' : badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  )
}

export function AccountRail({ me, items = [], unread = 0 }) {
  const navigate = useNavigate()
  const { searchQuery, setSearchQuery } = useStore()
  const handle = me?.email ? `@${me.email.split('@')[0]}` : ''

  const postsCount = pick(me?.raw, 'postsCount', 'posts_count') ?? 128
  const followersCount = pick(me?.raw, 'followersCount', 'followers_count') ?? '4.2K'
  const followingCount = pick(me?.raw, 'followingCount', 'following_count') ?? 312

  const primaryItems = items.filter(i => PRIMARY_PATHS.has(i.to))
  const secondaryItems = items.filter(i => !PRIMARY_PATHS.has(i.to) && i.to !== '/settings')
  const settingsItem = items.find(i => i.to === '/settings')

  const handleCreatePost = () => {
    const composer = document.getElementById('post-composer-input')
    if (composer) {
      composer.scrollIntoView({ behavior: 'smooth', block: 'center' })
      composer.focus()
    } else {
      navigate(me?.role === 'disabled_user' ? '/jobs' : '/communities')
    }
  }

  return (
    <aside
      className='hidden lg:sticky lg:top-4 lg:flex lg:max-h-[calc(100vh-2rem)] lg:flex-col'
      aria-label='القائمة الجانبية والحساب'
    >
      <div className='flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#172B2C]/12 bg-white shadow-[0_2px_12px_rgba(23,43,44,0.04)]'>
        {/* Top Header: Brand + Profile + 3-column Stats */}
        <div className='grid gap-3.5 border-b border-[#172B2C]/10 bg-[#FAF6F2]/75 p-4'>
          <div className='px-0.5'>
            <Logo />
          </div>

          <NavLink
            to='/settings'
            className='group flex items-center gap-3 rounded-xl p-1.5 -mx-1.5 transition-colors hover:bg-white/80 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'
          >
            <UserAvatar user={me} size={46} className='ring-2 ring-white shadow-xs' />
            <span className='min-w-0 flex-1'>
              <span className='block truncate text-[15px] font-semibold leading-[1.35] text-[#172B2C] group-hover:text-[#174B4E]'>
                {me.display_name}
              </span>
              {handle && (
                <span dir='ltr' className='block truncate text-end text-[12px] text-[#595959]'>
                  {handle}
                </span>
              )}
            </span>
          </NavLink>

          {/* 3-column Stats: Posts / Followers / Following */}
          <div className='grid grid-cols-3 divide-x divide-x-reverse divide-[#172B2C]/10 rounded-xl border border-[#172B2C]/10 bg-white py-2 text-center'>
            <div className='px-1'>
              <p className='text-[15px] font-semibold leading-tight text-[#172B2C] tabular-nums' dir='ltr'>{postsCount}</p>
              <p className='mt-0.5 text-[12px] text-[#595959]'>المنشورات</p>
            </div>
            <div className='px-1'>
              <p className='text-[15px] font-semibold leading-tight text-[#172B2C] tabular-nums' dir='ltr'>{followersCount}</p>
              <p className='mt-0.5 text-[12px] text-[#595959]'>المتابعون</p>
            </div>
            <div className='px-1'>
              <p className='text-[15px] font-semibold leading-tight text-[#172B2C] tabular-nums' dir='ltr'>{followingCount}</p>
              <p className='mt-0.5 text-[12px] text-[#595959]'>تتابع</p>
            </div>
          </div>

          {/* Search box */}
          <div className='relative'>
            <Search
              className='pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-[#595959]'
              strokeWidth={1.75}
              aria-hidden='true'
            />
            <input
              type='text'
              aria-label='بحث'
              placeholder='بحث'
              maxLength={100}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className='h-10 w-full rounded-xl border border-[#172B2C]/14 bg-white pe-8 ps-9 text-[14px] text-[#172B2C] placeholder:text-[#595959] transition-colors focus:border-[#174B4E] focus:outline-none focus:ring-2 focus:ring-[#174B4E]/15'
            />
            {searchQuery && (
              <button
                type='button'
                onClick={() => setSearchQuery('')}
                aria-label='مسح البحث'
                className='absolute inset-y-0 end-2 my-auto flex size-6 items-center justify-center rounded-full text-[#595959] hover:bg-[#172B2C]/8 hover:text-[#172B2C]'
              >
                <X className='size-3.5' aria-hidden='true' />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Grouped Navigation */}
        <nav className='flex-1 overflow-y-auto px-3 py-3' aria-label='التنقل الرئيسي'>
          <div className='grid gap-0.5'>
            {primaryItems.map(item => (
              <NavItem key={item.to} {...item} />
            ))}
            <NavItem to='/notifications' label='الإشعارات' icon={Bell} badge={unread} />
          </div>

          {secondaryItems.length > 0 && (
            <>
              <div className='my-2.5 h-px bg-[#172B2C]/8' role='separator' />
              <div className='grid gap-0.5'>
                {secondaryItems.map(item => (
                  <NavItem
                    key={item.to}
                    {...item}
                    accent={item.to === '/sos' ? 'sos' : undefined}
                  />
                ))}
              </div>
            </>
          )}

          {settingsItem && (
            <>
              <div className='my-2.5 h-px bg-[#172B2C]/8' role='separator' />
              <NavItem {...settingsItem} />
            </>
          )}
        </nav>

        {/* Pinned Bottom CTA */}
        <div className='border-t border-[#172B2C]/10 bg-[#FAF6F2]/50 p-4'>
          <button
            type='button'
            onClick={handleCreatePost}
            className='flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#174B4E] text-[15px] font-medium text-white transition-[background-color,transform] hover:bg-[#237272] active:scale-[0.99] active:bg-[#103537] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'
          >
            <Plus className='size-4' strokeWidth={2} aria-hidden='true' />
            إنشاء منشور
          </button>
        </div>
      </div>
    </aside>
  )
}
