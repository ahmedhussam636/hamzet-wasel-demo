import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronLeft, Plus } from 'lucide-react'
import Logo from '@/components/shadcn-studio/logo'
import { ExpandingSearch } from '@/components/ui/expanding-search'
import { AccessibilityMenuButton } from '@/lib/accessibility'
import { UserMenu } from '@/components/ui/user-menu'
import { useAccountMenuItems } from '@/components/shell/account-rail'
import { HOME } from '@/lib/routes'
import { useStore } from '@/lib/store'
import { NotificationsDropdown } from './notifications-dropdown'

const PAGE_LABELS = {
  '/jobs': 'لك',
  '/applications': 'طلباتي',
  '/help': 'المساعدة',
  '/directory': 'الجمعيات',
  '/tools': 'الأدوات',
  '/places': 'الأماكن',
  '/communities': 'المجتمعات',
  '/shops': 'المتاجر',
  '/sos': 'الطوارئ',
  '/messages': 'الرسائل',
  '/notifications': 'الإشعارات',
  '/settings': 'الإعدادات',
  '/volunteer': 'طلبات المساعدة',
  '/company': 'لوحة الشركة',
  '/association': 'لوحة الجمعية',
  '/shop': 'لوحة المتجر',
  '/admin': 'لوحة الإدارة',
}

export function TopBar({ unread = 0 }) {
  const { me, searchQuery, setSearchQuery } = useStore()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const accountItems = useAccountMenuItems()

  const baseRoute = `/${pathname.split('/').filter(Boolean)[0] || ''}`
  const currentLabel = PAGE_LABELS[baseRoute] || 'لك'

  const handleNewPost = () => {
    const composer = document.getElementById('post-composer-input')
    if (composer) {
      composer.scrollIntoView({ behavior: 'smooth', block: 'center' })
      composer.focus()
    } else {
      navigate(me?.role === 'disabled_user' ? '/jobs' : '/communities')
    }
  }

  return (
    <header className='sticky top-0 z-30 border-b border-ink/10 bg-surface/95 backdrop-blur-xs'>
      <div className='mx-auto flex h-16 max-w-[1080px] items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6'>
        {/* Start: Mobile Logo / Desktop Breadcrumb */}
        <div className='flex min-w-0 items-center gap-3'>
          <Link
            to={HOME[me?.role] || '/jobs'}
            aria-label='العودة إلى الرئيسية'
            className='rounded-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/30 lg:hidden'
          >
            <Logo className='shrink-0 whitespace-nowrap' />
          </Link>
          <nav aria-label='مسار الصفحة' className='hidden items-center gap-1.5 text-[14px] lg:flex'>
            <span className='text-ink-muted'>الرئيسية</span>
            <ChevronLeft className='size-4 text-ink-muted/70' aria-hidden='true' />
            <span className='font-semibold text-ink'>{currentLabel}</span>
          </nav>
        </div>

        {/* Middle: Expanding Search */}
        <div className='flex flex-1 justify-center'>
          <ExpandingSearch value={searchQuery} onChange={setSearchQuery} placeholder='بحث' />
        </div>

        {/* End: Accessibility Button + Messages & Notifications Dropdowns + Teal New Post CTA */}
        <div className='flex shrink-0 items-center gap-2'>
          <AccessibilityMenuButton />
          <NotificationsDropdown unread={unread} />

          <button
            type='button'
            onClick={handleNewPost}
            className='inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-solid px-3.5 text-[14px] font-medium text-white transition-colors hover:bg-brand-2-solid active:bg-brand-deep focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/30'
          >
            <Plus className='size-4' strokeWidth={2} aria-hidden='true' />
            <span className='hidden sm:inline'>منشور جديد</span>
          </button>

          {/* Mobile: the sidebar (and its account menu) is hidden below lg */}
          <div className='lg:hidden'>
            <UserMenu user={me} items={accountItems} compact side='bottom' align='end' />
          </div>
        </div>
      </div>
    </header>
  )
}
