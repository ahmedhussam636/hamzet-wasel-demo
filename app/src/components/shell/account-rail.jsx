import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LogOut, Settings, UserPlus } from 'lucide-react'
import Logo from '@/components/shadcn-studio/logo'
import { UserMenu } from '@/components/ui/user-menu'
import { HOME } from '@/lib/routes'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const PRIMARY_PATHS = new Set([
  '/jobs', '/volunteer', '/company', '/association', '/shop', '/admin',
  '/directory', '/messages', '/communities',
])

function SidebarNavItem({ to, label, icon: Icon, badge, accent }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => cn(
        'group relative flex min-h-12 flex-1 items-center justify-between gap-3 rounded-xl px-3.5 text-[15px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/30',
        isActive
          ? 'bg-mint font-semibold text-brand before:absolute before:inset-y-2.5 before:start-0 before:w-[3px] before:rounded-full before:bg-copper-solid'
          : accent === 'sos'
            ? 'font-medium text-clay hover:bg-peach/70'
            : 'font-medium text-ink/85 hover:bg-sand hover:text-ink',
      )}
    >
      {({ isActive }) => (
        <>
          <span className='flex min-w-0 items-center gap-3'>
            <Icon
              className={cn(
                'size-5 shrink-0 transition-colors',
                isActive ? 'text-brand' : accent === 'sos' ? 'text-clay' : 'text-ink-muted group-hover:text-ink',
              )}
              strokeWidth={1.75}
              aria-hidden='true'
            />
            <span className='truncate'>{label}</span>
          </span>
          {badge > 0 && (
            <span className='flex min-w-5.5 items-center justify-center rounded-full bg-copper-solid px-1.5 text-[12px] font-medium leading-5 text-white tabular-nums'>
              {badge > 99 ? '99+' : badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  )
}

// Shared by the sidebar menu (desktop) and the avatar menu in the top bar (mobile)
export function useAccountMenuItems() {
  const { signOut } = useStore()
  const navigate = useNavigate()
  const menuItems = [
    { label: 'الإعدادات', icon: Settings, onClick: () => navigate('/settings') },
    { label: 'إضافة حساب', icon: UserPlus, onClick: () => { signOut(); navigate('/register') } },
    { separator: true },
    { label: 'تسجيل الخروج', icon: LogOut, danger: true, flipIcon: true, onClick: signOut },
  ]
  return menuItems
}

export function AccountRail({ me, items = [], unreadMessages = 0 }) {
  const primaryItems = items.filter(i => PRIMARY_PATHS.has(i.to) && i.to !== '/settings')
  const extraItems = items.filter(i => !PRIMARY_PATHS.has(i.to) && i.to !== '/settings')

  const menuItems = useAccountMenuItems()

  return (
    <aside
      className='hidden lg:fixed lg:inset-y-0 lg:start-0 lg:z-40 lg:flex lg:w-[250px] lg:flex-col lg:border-e lg:border-ink/10 lg:bg-surface'
      aria-label='القائمة الجانبية'
    >
      {/* Brand header */}
      <div className='flex h-16 shrink-0 items-center justify-between border-b border-ink/8 px-5'>
        <Link
          to={HOME[me?.role] || '/jobs'}
          aria-label='العودة إلى الرئيسية'
          className='flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/30'
        >
          <Logo />
        </Link>
      </div>

      {/* Full-height distributed Navigation */}
      <div className='flex flex-1 flex-col overflow-y-auto px-3 py-4'>
        <nav className='flex flex-col gap-1.5' aria-label='التنقل الرئيسي'>
          {primaryItems.map(item => (
            <SidebarNavItem
              key={item.to}
              {...item}
              badge={item.to === '/messages' ? unreadMessages : 0}
            />
          ))}
        </nav>

        {extraItems.length > 0 && (
          <div className='mt-4 flex flex-1 flex-col border-t border-ink/8 pt-4'>
            <p className='mb-2 px-3.5 text-[12px] font-medium text-ink-muted'>أدواتك وخدماتك</p>
            <nav className='flex flex-1 flex-col justify-between gap-1.5' aria-label='الخدمات الإضافية'>
              {extraItems.map(item => (
                <SidebarNavItem
                  key={item.to}
                  {...item}
                  accent={item.to === '/sos' ? 'sos' : undefined}
                />
              ))}
            </nav>
          </div>
        )}
      </div>

      {/* Pinned bottom: UserMenu */}
      <div className='shrink-0 border-t border-ink/10 bg-surface p-3'>
        <UserMenu user={me} items={menuItems} side='top' align='center' />
      </div>
    </aside>
  )
}
