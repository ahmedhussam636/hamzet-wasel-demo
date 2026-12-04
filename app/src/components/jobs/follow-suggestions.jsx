import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ChevronLeft, Plus } from 'lucide-react'
import { AsyncState } from '@/components/async-state'
import { panelClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Spinner } from '@/components/ui/spinner'
import { feed as feedApi } from '@/lib/api/endpoints'
import { pick } from '@/lib/api/normalize'
import { useAction } from '@/lib/async'
import { cn } from '@/lib/utils'
import { focusRing } from './utils'

function SuggestionItem({ org, following, pending, onToggle }) {
  return (
    <li className='flex items-start gap-3'>
      <span aria-hidden='true' className='flex size-10 shrink-0 items-center justify-center rounded-full border border-[#172B2C]/12 bg-white text-[12px] font-semibold text-[#174B4E]'>
        <bdi>{org.name.slice(0, 2)}</bdi>
      </span>
      <div className='grid min-w-0 flex-1 gap-2'>
        <div>
          <p className='text-[14px] font-semibold leading-[1.5] text-[#172B2C]'>{org.name}</p>
          {org.sub && <p className='text-[13px] leading-[1.6] text-[#595959]'>{org.sub}</p>}
        </div>
        <button
          type='button'
          aria-pressed={following}
          aria-label={following ? `إلغاء متابعة ${org.name}` : `إضافة ${org.name} إلى موجزك`}
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={onToggle}
          className={cn(
            'inline-flex min-h-10 w-fit items-center gap-1.5 rounded-lg border px-3.5 text-[14px] font-medium transition-colors disabled:opacity-60',
            focusRing,
            following
              ? 'border-[#174B4E]/30 bg-[#E3EFEF] text-[#174B4E]'
              : 'border-[#172B2C]/18 bg-white text-[#172B2C] hover:border-[#174B4E] hover:text-[#174B4E]',
          )}
        >
          {pending
            ? <><Spinner className='size-4' aria-hidden='true' /> {following ? 'في موجزك' : 'إضافة'}</>
            : following ? <><Check className='size-4' aria-hidden='true' /> في موجزك</> : <><Plus className='size-4' aria-hidden='true' /> إضافة</>}
        </button>
      </div>
    </li>
  )
}

const toOrg = s => ({
  id: String(pick(s, 'organizationId', 'id', 'targetId') ?? ''),
  name: pick(s, 'name', 'displayName') || 'جهة مقترحة',
  sub: [pick(s, 'field'), pick(s, 'city')].filter(Boolean).join('، '),
})

// Side rail: organizations from GET /suggestions/follow, toggled with POST /follow/{id}
export function FollowSuggestions({ state }) {
  const { run, isPending } = useAction()
  const { toast } = useToast()
  const [followed, setFollowed] = useState(() => new Set())

  const toggle = async org => {
    if (isPending(org.id)) return
    const was = followed.has(org.id)
    const res = await run(org.id, () => feedApi.toggleFollow(org.id))
    if (!res.ok) return
    const active = typeof pick(res.data, 'active') === 'boolean' ? res.data.active : !was
    setFollowed(prev => {
      const next = new Set(prev)
      if (active) next.add(org.id)
      else next.delete(org.id)
      return next
    })
    toast(active ? `تمت إضافة ${org.name} إلى موجزك` : `تمت إزالة ${org.name} من موجزك`, 'info', { id: `follow-${org.id}` })
  }

  return (
    <aside className={`${panelClass} h-fit p-5 xl:sticky xl:top-22`} aria-labelledby='feed-suggestions-title'>
      <h2 id='feed-suggestions-title' className='text-[17px] font-semibold text-[#172B2C]'>أضف إلى موجزك</h2>
      <p className='mt-1 text-[14px] text-[#595959]'>جهات مقترحة لمتابعتها</p>

      <div className='mt-5' aria-live='polite'>
        <AsyncState state={state} rows={2} loadingLabel='جارٍ تحميل الاقتراحات' empty={<p className='text-[14px] text-[#595959]'>لا توجد جهات مقترحة حالياً</p>}>
          {list => (
            <ul className='grid gap-5'>
              {list.map(toOrg).filter(o => o.id).map(org => (
                <SuggestionItem
                  key={org.id}
                  org={org}
                  following={followed.has(org.id)}
                  pending={isPending(org.id)}
                  onToggle={() => toggle(org)}
                />
              ))}
            </ul>
          )}
        </AsyncState>
      </div>

      <Link
        to='/directory'
        className={cn('mt-5 flex min-h-10 items-center justify-between gap-2 border-t border-[#172B2C]/10 pt-4 text-[14px] font-medium text-[#174B4E] underline-offset-4 hover:underline', focusRing)}
      >
        دليل الجمعيات والمؤسسات
        <ChevronLeft className='size-4' aria-hidden='true' />
      </Link>
    </aside>
  )
}
