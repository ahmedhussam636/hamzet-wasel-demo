import { useState } from 'react'
import { ChevronsUpDown, Monitor, Moon, Sun, SunMoon } from 'lucide-react'
import { UserAvatar } from '@/components/kit'
import { Popover, PopoverPopup, PopoverTrigger } from '@/components/ui/popover'
import { useTheme } from '@/lib/theme'
import { cn } from '@/lib/utils'

const THEME_OPTIONS = [
  { value: 'light', label: 'فاتح', icon: Sun },
  { value: 'dark', label: 'داكن', icon: Moon },
  { value: 'system', label: 'حسب الجهاز', icon: Monitor },
]

// Inline segmented switch. It is one row in the menu: choosing keeps the menu open,
// and left/right arrows move between the options.
function ThemeSwitch({ theme, onChange }) {
  const index = Math.max(0, THEME_OPTIONS.findIndex(o => o.value === theme))

  const onKeyDown = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    // RTL: the visual "next" option sits to the left
    const step = e.key === 'ArrowLeft' ? 1 : -1
    const next = THEME_OPTIONS[(index + step + THEME_OPTIONS.length) % THEME_OPTIONS.length]
    onChange(next.value)
    e.currentTarget.querySelector(`[data-value="${next.value}"]`)?.focus()
  }

  return (
    <div className='flex min-h-10 items-center gap-2.5 rounded-xl px-3'>
      <SunMoon className='size-4 shrink-0 text-ink-muted' strokeWidth={1.75} aria-hidden='true' />
      <span className='flex-1 text-[14px] font-medium text-ink' aria-hidden='true'>المظهر</span>
      <div
        role='group'
        aria-label='المظهر'
        onKeyDown={onKeyDown}
        className='relative isolate inline-grid h-[30px] grid-flow-col auto-cols-[30px] rounded-lg bg-ink/6 p-[2px]'
      >
        {/* Sliding thumb */}
        <span
          aria-hidden='true'
          className='absolute inset-y-[2px] -z-10 w-[30px] rounded-md bg-surface-raised shadow-[0_1px_2px_rgba(0,0,0,0.12)] ring-1 ring-ink/8 transition-[inset-inline-start] duration-250 ease-out-soft'
          style={{ insetInlineStart: `calc(2px + ${index} * 30px)` }}
        />
        {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
          const active = value === theme
          return (
            <button
              key={value}
              type='button'
              role='menuitemradio'
              aria-checked={active}
              aria-label={label}
              title={label}
              data-value={value}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(value)}
              className={cn(
                'grid place-items-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
                active ? 'text-ink' : 'text-ink-muted hover:text-ink',
              )}
            >
              <Icon className='size-[15px]' strokeWidth={1.75} aria-hidden='true' />
            </button>
          )
        })}
      </div>
    </div>
  )
}

function UserMenu({
  user,
  items = [],
  side = 'top',
  align = 'center',
  showTheme = true,
  compact = false,
  className,
}) {
  const [open, setOpen] = useState(false)
  const themeCtx = useTheme()
  const handle = user?.email ? `@${user.email.split('@')[0]}` : ''

  const renderItem = (item, idx) => {
    if (item.separator) {
      return <div key={`sep-${idx}`} className='my-1 h-px bg-ink/10' role='separator' />
    }
    const Icon = item.icon
    return (
      <button
        key={item.label}
        type='button'
        role='menuitem'
        onClick={() => {
          setOpen(false)
          item.onClick?.()
        }}
        className={cn(
          'flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-start text-[14px] font-medium transition-colors',
          item.danger
            ? 'text-danger hover:bg-danger/10'
            : 'text-ink hover:bg-sand',
        )}
      >
        {Icon && (
          <Icon
            className={cn(
              'size-4 shrink-0',
              item.danger ? 'text-danger' : 'text-ink-muted',
              item.flipIcon && '-scale-x-100',
            )}
            strokeWidth={1.75}
            aria-hidden='true'
          />
        )}
        <span>{item.label}</span>
      </button>
    )
  }

  // The theme row goes just above the last group (sign out), as in the original component
  const lastSep = items.map(i => !!i.separator).lastIndexOf(true)
  const head = lastSep >= 0 ? items.slice(0, lastSep) : items
  const tail = lastSep >= 0 ? items.slice(lastSep + 1) : []
  const withTheme = showTheme && themeCtx

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label='قائمة الحساب'
        className={cn(
          compact
            ? 'flex size-10 items-center justify-center rounded-full transition-shadow focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/30'
            : 'group flex w-full items-center gap-2.5 rounded-xl p-2 text-start transition-colors hover:bg-sand focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/30',
          !compact && open && 'bg-sand',
          compact && open && 'ring-3 ring-brand/20',
          className,
        )}
      >
        {compact ? (
          <UserAvatar user={user} size={36} className='shrink-0' />
        ) : (
          <>
            <UserAvatar user={user} size={38} className='shrink-0' />
            <span className='min-w-0 flex-1'>
              <span className='block truncate text-[14px] font-semibold leading-tight text-ink group-hover:text-brand'>
                {user?.display_name}
              </span>
              {handle && (
                <span className='block truncate text-start text-[12px] text-ink-muted'>
                  <bdi dir='ltr'>{handle}</bdi>
                </span>
              )}
            </span>
            <ChevronsUpDown className='size-4 shrink-0 text-ink-muted transition-colors group-hover:text-ink' aria-hidden='true' />
          </>
        )}
      </PopoverTrigger>

      <PopoverPopup
        align={align}
        side={side}
        sideOffset={8}
        role='menu'
        className='w-[248px] overflow-hidden p-0'
      >
        {/* Account header */}
        <div className='flex items-center gap-2.5 border-b border-ink/10 bg-sand/70 px-3.5 py-3'>
          <UserAvatar user={user} size={34} className='shrink-0' />
          <div className='min-w-0 flex-1'>
            <p className='truncate text-[13px] font-semibold text-ink'>{user?.display_name}</p>
            {user?.email && (
              <p className='truncate text-start text-[12px] text-ink-muted'>
                <bdi dir='ltr'>{user.email}</bdi>
              </p>
            )}
          </div>
        </div>

        {/* Menu actions */}
        <div className='grid gap-0.5 p-1.5'>
          {head.map(renderItem)}
          {withTheme && (
            <>
              <div className='my-1 h-px bg-ink/10' role='separator' />
              <ThemeSwitch theme={themeCtx.theme} onChange={themeCtx.setTheme} />
            </>
          )}
          {lastSep >= 0 && <div className='my-1 h-px bg-ink/10' role='separator' />}
          {tail.map((item, i) => renderItem(item, lastSep + 1 + i))}
        </div>
      </PopoverPopup>
    </Popover>
  )
}

export { UserMenu }
