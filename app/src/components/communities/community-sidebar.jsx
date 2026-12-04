import { Check, Plus, Users } from 'lucide-react'
import { AsyncState } from '@/components/async-state'
import { cn } from '@/lib/utils'

// Top feed filter tabs (all / following) + responsive 2-column community picker with join buttons.
export function CommunitySidebar({
  communities,
  selectedId,
  followingOnly,
  onSelect,
  onFollowing,
  onToggleJoin,
  isPending,
}) {
  const isAll = !selectedId && !followingOnly

  return (
    <section
      className='grid min-w-0 gap-4 rounded-[14px] border border-ink/12 bg-surface p-4 shadow-[0_1px_3px_rgba(23,43,44,0.04)]'
      aria-label='قائمة المجتمعات'
    >
      {/* Top filter tabs */}
      <div className='flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-2.5'>
        <div role='tablist' aria-label='تصفية منشورات المجتمعات' className='flex items-center gap-5'>
          <button
            type='button'
            role='tab'
            aria-selected={isAll}
            onClick={() => onSelect('')}
            className={cn(
              'relative pb-2.5 -mb-2.5 text-[14px] transition-colors outline-none',
              isAll
                ? 'font-semibold text-brand after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:rounded-full after:bg-copper-solid'
                : 'font-medium text-ink-muted hover:text-ink',
            )}
          >
            كل المنشورات
          </button>
          <button
            type='button'
            role='tab'
            aria-selected={followingOnly}
            onClick={onFollowing}
            className={cn(
              'relative pb-2.5 -mb-2.5 text-[14px] transition-colors outline-none',
              followingOnly
                ? 'font-semibold text-brand after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:rounded-full after:bg-copper-solid'
                : 'font-medium text-ink-muted hover:text-ink',
            )}
          >
            من تتابعهم
          </button>
        </div>

        <span className='inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-muted'>
          <Users className='size-3.5 text-brand' strokeWidth={1.75} aria-hidden='true' />
          اختر مجتمعاً
        </span>
      </div>

      {/* Responsive communities grid */}
      <AsyncState state={communities} empty='لا توجد مجتمعات بعد' isEmpty={d => !d?.length} loadingLabel='جارٍ التحميل' rows={1}>
        {list => (
          <ul className='grid gap-2.5 sm:grid-cols-2'>
            {list.map(c => {
              const active = selectedId === c.id
              const busy = isPending(`join-${c.id}`)
              return (
                <li
                  key={c.id}
                  className={cn(
                    'flex min-w-0 items-center justify-between gap-2 rounded-xl border p-2 transition-colors',
                    active
                      ? 'border-brand/35 bg-mint/70'
                      : 'border-ink/10 bg-sand/60 hover:border-ink/20',
                  )}
                >
                  <button
                    type='button'
                    aria-pressed={active}
                    onClick={() => onSelect(active ? '' : c.id)}
                    className={cn(
                      'min-w-0 flex-1 truncate px-1.5 py-1 text-start text-[14px] transition-colors outline-none',
                      active ? 'font-semibold text-brand' : 'font-medium text-ink',
                    )}
                  >
                    {c.name}
                  </button>

                  <button
                    type='button'
                    disabled={busy}
                    aria-label={c.joined ? `مغادرة ${c.name}` : `الانضمام إلى ${c.name}`}
                    onClick={() => onToggleJoin(c)}
                    className={cn(
                      'inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[12px] font-medium transition-colors disabled:opacity-60',
                      c.joined
                        ? 'border-brand/25 bg-surface text-brand hover:bg-mint'
                        : 'border-brand bg-brand-solid text-white hover:bg-brand-2-solid',
                    )}
                  >
                    {c.joined
                      ? <><Check className='size-3.5' aria-hidden='true' /> منضم</>
                      : <><Plus className='size-3.5' aria-hidden='true' /> انضمام</>}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </AsyncState>
    </section>
  )
}
