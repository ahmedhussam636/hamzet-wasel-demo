import { Users } from 'lucide-react'
import { AsyncState } from '@/components/async-state'
import { cardClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const filterClass = active => cn(
  'rounded-lg px-3 py-2 text-start text-[14px] font-medium transition-colors',
  active ? 'bg-[#E3EFEF] text-[#174B4E]' : 'text-[#172B2C] hover:bg-[#FAF6F2]',
)

// Feed filters (all / following) and the community list with join buttons.
// communities is the useAsync state holding communityView objects.
export function CommunitySidebar({ communities, selectedId, followingOnly, onSelect, onFollowing, onToggleJoin, isPending }) {
  return (
    <aside className={cn(cardClass, 'grid gap-3 p-4')} aria-label='قائمة المجتمعات'>
      <h2 className='flex items-center gap-2 text-[16px] font-semibold text-[#172B2C]'>
        <Users className='size-4 text-[#174B4E]' aria-hidden='true' />
        المجتمعات
      </h2>
      <div className='grid gap-1.5'>
        <button type='button' aria-pressed={!selectedId && !followingOnly} onClick={() => onSelect('')} className={filterClass(!selectedId && !followingOnly)}>
          كل المنشورات
        </button>
        <button type='button' aria-pressed={followingOnly} onClick={onFollowing} className={filterClass(followingOnly)}>
          من تتابعهم
        </button>
      </div>

      <div className='border-t border-[#172B2C]/10 pt-3'>
        <AsyncState state={communities} empty='لا توجد مجتمعات بعد' isEmpty={d => !d?.length} loadingLabel='جارٍ التحميل' rows={2}>
          {list => (
            <ul className='grid gap-2'>
              {list.map(c => {
                const active = selectedId === c.id
                const busy = isPending(`join-${c.id}`)
                return (
                  <li key={c.id} className='flex items-center justify-between gap-2'>
                    <button
                      type='button'
                      aria-pressed={active}
                      onClick={() => onSelect(c.id)}
                      className={cn(
                        'min-w-0 flex-1 truncate rounded-lg px-2.5 py-2 text-start text-[14px] transition-colors',
                        active ? 'bg-[#E3EFEF] font-semibold text-[#174B4E]' : 'text-[#172B2C] hover:bg-[#FAF6F2]',
                      )}
                    >
                      {c.name}
                    </button>
                    <Button
                      type='button'
                      size='sm'
                      variant={c.joined ? 'outline' : 'secondary'}
                      disabled={busy}
                      aria-label={c.joined ? `مغادرة ${c.name}` : `الانضمام إلى ${c.name}`}
                      onClick={() => onToggleJoin(c)}
                    >
                      {c.joined ? 'منضم' : 'انضمام'}
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
        </AsyncState>
      </div>
    </aside>
  )
}
