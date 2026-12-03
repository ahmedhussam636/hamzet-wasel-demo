import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'

function MoreMenu({ items, onClose }) {
  return (
    <div className='fixed inset-0 z-30 md:hidden'>
      <div className='fixed inset-0 bg-[#172B2C]/25' onClick={onClose} aria-hidden='true' />
      <div
        role='menu'
        aria-label='المزيد من الصفحات'
        className='enter fixed bottom-20 end-3 z-10 min-w-[180px] rounded-2xl border border-[#172B2C]/14 bg-white p-2 shadow-[0_8px_24px_rgba(23,43,44,0.08)]'
      >
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            role='menuitem'
            onClick={onClose}
            className={({ isActive }) => cn(
              'flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[14px] transition-colors',
              isActive ? 'bg-[#E3EFEF] font-semibold text-[#174B4E]' : 'text-[#172B2C] hover:bg-[#F5E8DF4D]',
            )}
          >
            <Icon className='size-4' strokeWidth={1.75} aria-hidden='true' />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </div>
  )
}

// Bottom tabs on phones: the first four destinations, the rest behind «المزيد»
export function MobileTabBar({ items }) {
  const [moreOpen, setMoreOpen] = useState(false)
  const { pathname } = useLocation()
  const hasMore = items.length > 5
  const primary = hasMore ? items.slice(0, 4) : items
  const extra = hasMore ? items.slice(4) : []
  const extraActive = extra.some(i => pathname === i.to)

  return (
    <>
      {moreOpen && hasMore && <MoreMenu items={extra} onClose={() => setMoreOpen(false)} />}
      <nav className='fixed inset-x-0 bottom-0 z-30 flex h-16 items-stretch justify-around border-t border-[#172B2C]/14 bg-white px-1 md:hidden' aria-label='شريط التنقل السفلي'>
        {primary.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMoreOpen(false)}
            className={({ isActive }) => cn(
              'flex flex-1 flex-col items-center justify-center gap-0.5 border-t-2 text-[12px] transition-colors',
              isActive ? 'border-[#E14A22] font-semibold text-[#174B4E]' : 'border-transparent text-[#595959]',
            )}
          >
            <Icon className='size-[18px]' strokeWidth={1.75} aria-hidden='true' />
            <span className='truncate'>{label}</span>
          </NavLink>
        ))}
        {hasMore && (
          <button
            type='button'
            aria-expanded={moreOpen}
            aria-haspopup='menu'
            aria-label='المزيد من الصفحات'
            onClick={() => setMoreOpen(o => !o)}
              className={cn(
                'flex flex-1 flex-col items-center justify-center gap-0.5 text-[12px] transition-colors',
                moreOpen || extraActive ? 'font-semibold text-[#174B4E]' : 'text-[#595959]',
              )}
          >
            <MoreHorizontal className='size-[18px]' strokeWidth={1.75} aria-hidden='true' />
            <span className='truncate'>المزيد</span>
          </button>
        )}
      </nav>
    </>
  )
}
