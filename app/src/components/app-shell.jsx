import { Outlet, useLocation } from 'react-router-dom'
import { AccountRail } from '@/components/shell/account-rail'
import { MobileTabBar } from '@/components/shell/mobile-tab-bar'
import { NAV } from '@/components/shell/nav-config'
import { TopBar } from '@/components/shell/top-bar'
import { useUnreadCount } from '@/components/shell/use-unread-count'
import { useStore } from '@/lib/store'

export default function AppShell() {
  const { me } = useStore()
  const { pathname } = useLocation()
  const unread = useUnreadCount(pathname)
  const items = NAV[me.role] || []

  return (
    <div className='min-h-screen bg-white'>
      {/* Mobile / tablet header only; desktop uses the RTL sidebar */}
      <TopBar items={items} unread={unread} />

      <div className='mx-auto grid max-w-[1320px] gap-6 px-4 py-5 pb-24 sm:px-6 lg:grid-cols-[264px_minmax(0,1fr)] lg:py-6'>
        <AccountRail me={me} items={items} unread={unread} />
        <main className='min-w-0'>
          <Outlet />
        </main>
      </div>

      <MobileTabBar items={items} />
    </div>
  )
}
