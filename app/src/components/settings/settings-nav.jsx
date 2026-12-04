import { useA11y } from '@/lib/accessibility'

// "On this page" links that scroll to a section and move focus to its heading
export function SettingsNav({ sections }) {
  const { resolved } = useA11y()

  const goTo = id => {
    const el = document.getElementById(id)
    if (!el) return
    const reduce = resolved.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    document.getElementById(`${id}-title`)?.focus({ preventScroll: true })
  }

  return (
    <nav aria-label='أقسام الإعدادات' className='sticky top-24 hidden xl:block'>
      <p className='text-[13px] text-ink-muted'>في هذه الصفحة</p>
      <ul className='mt-2 grid border-s border-ink/12'>
        {sections.map(s => (
          <li key={s.id}>
            <button
              type='button'
              onClick={() => goTo(s.id)}
              className='-ms-px flex min-h-10 w-full items-center border-s-2 border-transparent ps-4 text-start text-[14px] text-ink transition-colors hover:border-brand hover:text-brand focus-visible:ring-3 focus-visible:ring-brand/25'
            >
              {s.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
