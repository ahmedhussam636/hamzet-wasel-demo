import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

function ExpandingSearch({
  value = '',
  onChange,
  placeholder = 'بحث',
  maxLength = 100,
  className,
}) {
  const inputRef = useRef(null)
  const [focused, setFocused] = useState(false)
  const expanded = focused || value.length > 0

  // Press "/" outside editable fields to focus search
  useEffect(() => {
    const onKey = e => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return
      e.preventDefault()
      inputRef.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const handleKeyDown = e => {
    if (e.key === 'Escape') {
      if (value) onChange?.('')
      inputRef.current?.blur()
    }
  }

  return (
    <div
      data-slot='expanding-search'
      data-expanded={expanded || undefined}
      className={cn(
        'relative flex h-10 items-center rounded-xl border transition-[width,border-color,background-color] duration-200',
        expanded
          ? 'w-full max-w-[360px] border-brand bg-surface ring-3 ring-brand/15'
          : 'w-44 border-ink/14 bg-sand/80 hover:border-ink/25 sm:w-60',
        className,
      )}
    >
      <Search
        className={cn(
          'pointer-events-none ms-3 size-4 shrink-0 transition-colors',
          expanded ? 'text-brand' : 'text-ink-muted',
        )}
        strokeWidth={1.75}
        aria-hidden='true'
      />
      <input
        ref={inputRef}
        type='text'
        aria-label={placeholder}
        placeholder={placeholder}
        maxLength={maxLength}
        value={value}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={handleKeyDown}
        onChange={e => onChange?.(e.target.value)}
        className='h-full min-w-0 flex-1 bg-transparent px-2 text-[14px] text-ink placeholder:text-ink-muted outline-none'
      />
      {value ? (
        <button
          type='button'
          onClick={() => {
            onChange?.('')
            inputRef.current?.focus()
          }}
          aria-label='مسح البحث'
          className='me-2 flex size-6 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-ink/10 hover:text-ink'
        >
          <X className='size-3.5' aria-hidden='true' />
        </button>
      ) : (
        <kbd
          aria-hidden='true'
          className='me-2.5 hidden rounded-md border border-ink/14 bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink-muted sm:inline-block'
        >
          /
        </kbd>
      )}
    </div>
  )
}

export { ExpandingSearch }
