import { NavLink } from 'react-router-dom'
import { Bell, LogOut, Search, Volume2, VolumeX, X } from 'lucide-react'
import Logo from '@/components/shadcn-studio/logo'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { useA11y } from '@/lib/accessibility'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

function SearchBox() {
  const { searchQuery, setSearchQuery } = useStore()
  return (
    <InputGroup className='w-full min-w-[96px] max-w-[240px] rounded-lg border-[#172B2C]/18 bg-[#F5E8DF4D] focus-within:bg-white'>
      <InputGroupAddon align='inline-start'>
        <Search strokeWidth={1.75} aria-hidden='true' />
      </InputGroupAddon>
      <InputGroupInput
        type='text'
        size='sm'
        aria-label='بحث'
        placeholder='بحث'
        maxLength={100}
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
        className='px-1.5 text-[14px]'
      />
      {searchQuery && (
        <InputGroupAddon align='inline-end'>
          <button
            type='button'
            onClick={() => setSearchQuery('')}
            aria-label='مسح البحث'
            className='flex size-5 items-center justify-center rounded-full text-[#595959] transition-colors hover:bg-[#172B2C]/10 hover:text-[#172B2C]'
          >
            <X className='size-3.5' aria-hidden='true' />
          </button>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}

function DesktopNav({ items }) {
  return (
    <nav className='hidden h-full items-stretch gap-0.5 md:flex' aria-label='التنقل الرئيسي'>
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) => cn(
            'flex min-w-[68px] flex-col items-center justify-center gap-0.5 border-b-2 px-2.5 text-[12px] transition-colors',
            isActive ? 'border-[#E14A22] font-semibold text-[#174B4E]' : 'border-transparent text-[#595959] hover:text-[#172B2C]',
          )}
        >
          <Icon className='size-[18px]' strokeWidth={1.75} aria-hidden='true' />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

function NotificationsLink({ unread }) {
  return (
    <NavLink
      to='/notifications'
      title='الإشعارات'
      aria-label={unread > 0 ? `الإشعارات (${unread} غير مقروء)` : 'الإشعارات'}
      className={({ isActive }) => cn(
        'relative rounded-lg p-2 transition-colors',
        isActive ? 'bg-[#E3EFEF] text-[#174B4E]' : 'text-[#595959] hover:bg-[#F5E8DF4D] hover:text-[#172B2C]',
      )}
    >
      <Bell className='size-[18px]' strokeWidth={1.75} aria-hidden='true' />
      {unread > 0 && (
        <span className='absolute end-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-[#E14A22] px-1 text-[10px] font-semibold leading-4 text-white tabular-nums'>
          {unread > 99 ? '99+' : unread}
        </span>
      )}
    </NavLink>
  )
}

function ScreenReaderToggle() {
  const { prefs, toggleScreenReader } = useA11y()
  const on = prefs.screenReader
  return (
    <button
      type='button'
      onClick={toggleScreenReader}
      aria-pressed={on}
      aria-label={on ? 'إيقاف قارئ الشاشة' : 'تشغيل قارئ الشاشة'}
      className={cn(
        'flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors',
        on ? 'border-[#174B4E]/30 bg-[#E3EFEF] text-[#174B4E]' : 'border-[#172B2C]/16 bg-white text-[#595959] hover:bg-[#F5E8DF4D]',
      )}
    >
      {on ? <Volume2 className='size-4' aria-hidden='true' /> : <VolumeX className='size-4' aria-hidden='true' />}
      <span className='hidden lg:inline'>{on ? 'قارئ الشاشة: مفعّل' : 'قارئ الشاشة: متوقف'}</span>
    </button>
  )
}

export function TopBar({ items, unread }) {
  const { signOut } = useStore()
  return (
    <header className='sticky top-0 z-20 border-b border-[#172B2C]/14 bg-white/95 backdrop-blur-xs lg:hidden'>
      <div className='mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6'>
        <div className='flex min-w-0 flex-1 items-center gap-3 sm:gap-4 md:flex-initial'>
          <Logo className='shrink-0 whitespace-nowrap' />
          <SearchBox />
        </div>

        <DesktopNav items={items} />

        <div className='flex shrink-0 items-center gap-1'>
          <NotificationsLink unread={unread} />
          <ScreenReaderToggle />
          <button
            type='button'
            onClick={signOut}
            title='تسجيل الخروج'
            aria-label='تسجيل الخروج'
            className='rounded-lg p-2 text-[#595959] transition-colors hover:bg-[#D93E39]/10 hover:text-[#D93E39]'
          >
            <LogOut className='size-[18px] -scale-x-100' strokeWidth={1.75} aria-hidden='true' />
          </button>
        </div>
      </div>
    </header>
  )
}
