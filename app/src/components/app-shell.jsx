import { Outlet, useLocation } from 'react-router-dom'
import { AccountRail } from '@/components/shell/account-rail'
import { ContextRail } from '@/components/shell/context-rail'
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
    <div className='min-h-screen bg-sand text-ink'>
      {/* Fixed 250px start sidebar on desktop */}
      <AccountRail me={me} items={items} unread={unread} />

      {/* Workspace beside the fixed sidebar */}
      <div className='flex min-h-screen flex-col lg:ps-[250px]'>
        {/* Sticky top bar above the main content area */}
        <TopBar unread={unread} />

        {/* Central feed (650–700px) + 316px opposite rail */}
        <div className='mx-auto grid w-full max-w-[1080px] flex-1 gap-7 px-4 py-6 pb-24 sm:px-6 xl:grid-cols-[minmax(0,690px)_316px] xl:justify-center'>
          <main className='min-w-0'>
            <Outlet />
          </main>

          <ContextRail me={me} />
        </div>
      </div>

      <MobileTabBar items={items} />
    </div>
  )
}
